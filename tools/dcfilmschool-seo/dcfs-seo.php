<?php
/**
 * Plugin Name: DCFS SEO & Schema
 * Description: DC Film School 結構化資料（Organization / WebSite / Article / Breadcrumb）、sitemap 清理、meta description、舊站連結與分頁修正，以及導流到 DC Films 的文章內 CTA。
 * Version:     1.2.1
 * Author:      DC Films
 *
 * 安裝：WordPress 後台「外掛 → 安裝外掛 → 上傳外掛」上傳 dcfs-seo.zip 並啟用。
 * 移除：在後台停用並刪除即可，不會留下任何資料庫設定。
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/* =====================================================================
 * 設定：只要改這一段
 * ===================================================================== */

const DCFS_SITE_NAME      = 'DC Film School 影製所';
const DCFS_ALT_NAME       = '影製所';
// 品牌 Logo（正方形、至少 112x112 的 PNG/JPG）。留空就用 WordPress「網站圖示」。
const DCFS_LOGO_URL       = '';
// 官方社群帳號（有就填，會寫進 sameAs）。不要放 DC Films 的網址，那是另一個組織。
const DCFS_SAME_AS        = array(
	// 'https://www.facebook.com/xxxx',
	// 'https://www.instagram.com/xxxx',
	// 'https://www.youtube.com/@xxxx',
);

// DC Films 是平行品牌，不是母公司，所以結構化資料「不」宣告 DC Films 為 parentOrganization。
// 兩站的關聯靠文章內連結（第 4 段）建立。
const DCFILMS_URL         = 'https://dcfilms.tv/';

// 選填：如果兩個品牌同屬一間登記公司（例如某某有限公司），在這裡填公司名稱與官網，
// 兩站的 schema 都指向它當 parentOrganization，Google 才會把它們視為同一個集團。不確定就留空。
const DCFS_PARENT_ORG_NAME = '';
const DCFS_PARENT_ORG_URL  = '';

// 只在這些分類（slug）的文章底部放 DC Films CTA。跟商業製作無關的（影視新聞、卡司八卦）不放，避免硬導流。
const DCFS_CTA_CATEGORIES = array(
	'producing',      // 攝影剪輯音效
	'preproduction',  // 前製編劇導演
	'films',          // 短片動畫廣告MV
	'shooting',       // 產業聚焦
	'product-info',   // 器材使用鏡頭分析
	'art-designing',  // 美術妝髮特效
	'ai影像製作',      // AI影像製作（WordPress 存的是解碼後的 slug）
);

// 首頁文章列表每頁幾篇，必須和佈景主題實際顯示的數量一致（目前是 9）。
// 佈景主題自己查文章、每頁 9 篇，但 WordPress 主查詢是每頁 10 篇，兩邊頁數不同，
// 所以分頁列到第 53 頁，第 49 頁起卻是 404。日後改了佈景主題的篇數，這裡要一起改。
const DCFS_HOME_PER_PAGE  = 9;

// 舊站（/article/…、/preview/…）連結裡的標題，和現在的文章標題對不起來的，在這裡手動指定。
// 左邊是舊標題，右邊是文章 ID。標題或網址代稱對得上的會自動找到，不用列。
const DCFS_OLD_TITLES     = array(
	'電影般的人像佈光怎麼打？認識輪廓光、負補光、林布蘭光' => 65, // 標題日後要改，先保留舊標題
	'拍片都用哪些燈光設備？你不可不知的常用電影燈具' => 157, // 同上
	'《黑暗騎士：黎明昇起》飛機真的解體？高空動作場面拍攝秘辛' => 105,
	'拍出色彩飽滿的廣告作品，導演Camille Marotte展現創作通才的實力' => 127,
	'《鋼鐵人》開啟漫威電影宇宙，幕後特效、道具製作大揭' => 132,
	'〈Cellophane〉神祕符號構築前衛影像，碧玉御用MV導演大開創意腦洞' => 148,
	'經典場景如何誕生？一窺《瘋狂亞洲富豪》、《一級玩家》的幕後巧思' => 166,
	'解開電影中的酒、香菸、毒品之謎──實用幕後道具製作攻略' => 205,
	'準備好起飛了嗎？4支機上安全宣導，創意結合電影元素' => 206,
	'電影的色彩機密——《駭客任務》《刺激1995》中的用色意涵' => 211,
	'女性用品廣告歌頌私密處，導演Kim Gehrig大膽突破想像框架' => 213,
	'《八惡人》以70釐米大片幅底片，創造震撼的視覺饗宴' => 227,
	'鬼才柯恩兄弟刻畫黑色喜劇——從《冰血暴》《險路勿近》解析創作風格' => 233,
	'威肯MV〈Call Out My Name〉展現奇觀視覺，新秀導演Grant Singer橫行歐美樂壇' => 235,
	'無人空拍機捕捉電影場景——《哈利波特》《007》《權力遊戲》運用大盤點' => 241,
	'《玩命再劫》導演Edgar Wright潑灑色彩，MV〈Color〉重現復古歌舞風貌' => 258,
	'《東方快車謀殺案》以真實列車場景，創造現代設計美學' => 263,
	'追求優雅流暢質感，《絕美之城》《年輕教宗》鏡頭詩意動人' => 325,
	'威肯MV〈False Alarm〉，《超狂亨利》導演Ilya Naishuller以POV呈現第一人稱暴力美學角——MV導演Ilya Naishuller以POV呈現第一人稱暴力鏡頭' => 342,
	'「我」就是主角——MV導演Ilya Naishuller以POV呈現第一人稱暴力鏡頭' => 342,
	'縮小版的荒涼末世——《銀翼殺手2049》以微型模型打造科幻之城' => 346,
	'失戀之後只好動手術忘記你愛情哪有一定的公式王牌冤家' => 380,
	'殺手沒有假期瘋狗綁票令意外導演Martin McDonagh四年一部電影' => 386,
	'TALKS專欄楊川宏——談肖像攝影，畫面是來自攝影關係的成果' => 389,
	'Behind the Scenes of the Cities —《樂來樂愛你》格里斐斯公園、《春光乍洩》伊瓜蘇瀑布、《星際效應》冰島' => 428,
	'藝術電影中你不知道的光影故事——歐洲攝影大師 Christian Berger' => 443,
);

// dcfilms.tv 已不存在的舊網址 → 現在的網址
const DCFS_DCFILMS_MOVED  = array(
	'dc-films'       => 'https://dcfilms.tv/',
	'about-dc-films' => 'https://dcfilms.tv/about',
);

/* =====================================================================
 * 1. 結構化資料（JSON-LD）
 * 目前 Yoast 在本站沒有輸出任何 schema；這裡由本外掛統一輸出，
 * 並明確關閉 Yoast 的 schema，避免日後有人打開後重複輸出兩份。
 * ===================================================================== */

add_filter( 'wpseo_json_ld_output', '__return_false', 99 );

function dcfs_org_id() {
	return home_url( '/#organization' );
}

function dcfs_website_id() {
	return home_url( '/#website' );
}

function dcfs_logo_url() {
	if ( DCFS_LOGO_URL ) {
		return DCFS_LOGO_URL;
	}
	$icon = get_site_icon_url( 512 );
	return $icon ? $icon : '';
}

function dcfs_organization_node() {
	$node = array(
		'@type'              => 'Organization',
		'@id'                => dcfs_org_id(),
		'name'               => DCFS_SITE_NAME,
		'alternateName'      => DCFS_ALT_NAME,
		'url'                => home_url( '/' ),
	);
	if ( DCFS_PARENT_ORG_NAME && DCFS_PARENT_ORG_URL ) {
		$node['parentOrganization'] = array(
			'@type' => 'Organization',
			'@id'   => trailingslashit( DCFS_PARENT_ORG_URL ) . '#organization',
			'name'  => DCFS_PARENT_ORG_NAME,
			'url'   => DCFS_PARENT_ORG_URL,
		);
	}
	$logo = dcfs_logo_url();
	if ( $logo ) {
		$node['logo'] = array(
			'@type' => 'ImageObject',
			'url'   => $logo,
		);
	}
	if ( DCFS_SAME_AS ) {
		$node['sameAs'] = array_values( DCFS_SAME_AS );
	}
	return $node;
}

function dcfs_website_node() {
	return array(
		'@type'           => 'WebSite',
		'@id'             => dcfs_website_id(),
		'url'             => home_url( '/' ),
		'name'            => DCFS_SITE_NAME,
		'description'     => get_bloginfo( 'description' ),
		'inLanguage'      => 'zh-TW',
		'publisher'       => array( '@id' => dcfs_org_id() ),
		'potentialAction' => array(
			'@type'       => 'SearchAction',
			'target'      => array(
				'@type'       => 'EntryPoint',
				'urlTemplate' => home_url( '/?s={search_term_string}' ),
			),
			'query-input' => 'required name=search_term_string',
		),
	);
}

function dcfs_primary_category( $post_id ) {
	// 有 Yoast「主要分類」就用它，否則取第一個分類
	if ( class_exists( 'WPSEO_Primary_Term' ) ) {
		$primary = ( new WPSEO_Primary_Term( 'category', $post_id ) )->get_primary_term();
		if ( $primary ) {
			$term = get_term( $primary, 'category' );
			if ( $term && ! is_wp_error( $term ) ) {
				return $term;
			}
		}
	}
	$cats = get_the_category( $post_id );
	return $cats ? $cats[0] : null;
}

function dcfs_article_nodes( $post ) {
	$url    = get_permalink( $post );
	$author = get_userdata( $post->post_author );
	$cat    = dcfs_primary_category( $post->ID );

	$article = array(
		'@type'            => 'Article',
		'@id'              => $url . '#article',
		'headline'         => wp_strip_all_tags( get_the_title( $post ) ),
		'description'      => wp_strip_all_tags( get_the_excerpt( $post ) ),
		'url'              => $url,
		'mainEntityOfPage' => array( '@id' => $url ),
		'datePublished'    => get_post_time( 'c', true, $post ),
		'dateModified'     => get_post_modified_time( 'c', true, $post ),
		'inLanguage'       => 'zh-TW',
		'isPartOf'         => array( '@id' => dcfs_website_id() ),
		'publisher'        => array( '@id' => dcfs_org_id() ),
		'author'           => array(
			'@type' => 'Person',
			'name'  => $author ? $author->display_name : DCFS_ALT_NAME . ' 編輯部',
			// 作者頁已導回首頁（見第 2 段），所以這裡不連作者頁
			'url'   => home_url( '/' ),
		),
	);
	if ( $cat ) {
		$article['articleSection'] = $cat->name;
	}
	$tags = get_the_tags( $post->ID );
	if ( $tags ) {
		$article['keywords'] = implode( ',', wp_list_pluck( $tags, 'name' ) );
	}
	if ( has_post_thumbnail( $post ) ) {
		$img = wp_get_attachment_image_src( get_post_thumbnail_id( $post ), 'full' );
		if ( $img ) {
			$article['image'] = array(
				'@type'  => 'ImageObject',
				'url'    => $img[0],
				'width'  => (int) $img[1],
				'height' => (int) $img[2],
			);
		}
	}

	$crumbs = array(
		array( 'name' => '首頁', 'item' => home_url( '/' ) ),
	);
	if ( $cat ) {
		$crumbs[] = array( 'name' => $cat->name, 'item' => get_category_link( $cat ) );
	}
	$crumbs[] = array( 'name' => wp_strip_all_tags( get_the_title( $post ) ), 'item' => $url );

	return array( $article, dcfs_breadcrumb_node( $url, $crumbs ) );
}

function dcfs_breadcrumb_node( $url, $crumbs ) {
	$items = array();
	foreach ( $crumbs as $i => $c ) {
		$items[] = array(
			'@type'    => 'ListItem',
			'position' => $i + 1,
			'name'     => $c['name'],
			'item'     => $c['item'],
		);
	}
	return array(
		'@type'           => 'BreadcrumbList',
		'@id'             => $url . '#breadcrumb',
		'itemListElement' => $items,
	);
}

add_action( 'wp_head', function () {
	if ( is_admin() || is_feed() || is_404() ) {
		return;
	}

	$graph = array( dcfs_organization_node(), dcfs_website_node() );

	if ( is_singular( 'post' ) ) {
		$graph = array_merge( $graph, dcfs_article_nodes( get_queried_object() ) );
	} elseif ( is_category() ) {
		$term    = get_queried_object();
		$url     = get_category_link( $term );
		$graph[] = array(
			'@type'      => 'CollectionPage',
			'@id'        => $url,
			'url'        => $url,
			'name'       => $term->name,
			'isPartOf'   => array( '@id' => dcfs_website_id() ),
			'inLanguage' => 'zh-TW',
			'breadcrumb' => array( '@id' => $url . '#breadcrumb' ),
		);
		$graph[] = dcfs_breadcrumb_node( $url, array(
			array( 'name' => '首頁', 'item' => home_url( '/' ) ),
			array( 'name' => $term->name, 'item' => $url ),
		) );
	}

	echo "\n<script type=\"application/ld+json\" class=\"dcfs-schema\">"
		. wp_json_encode(
			array( '@context' => 'https://schema.org', '@graph' => $graph ),
			JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
		)
		. "</script>\n";
}, 20 );

/* =====================================================================
 * 2. Sitemap 清理
 * - 移除作者 sitemap：目前公開列出 /author/info/、/author/dcfs-editor/，等於把後台帳號名稱給人看，且是低價值頁面
 * - 移除範例頁與會員系統頁（sample-page、登入、會員後台）
 * ===================================================================== */

add_filter( 'wp_sitemaps_add_provider', function ( $provider, $name ) {
	return 'users' === $name ? false : $provider;
}, 10, 2 );

function dcfs_noindex_page_slugs() {
	return array( 'sample-page', 'member-dashboard', 'member-welcome', 'wishlist-member', 'login' );
}

add_filter( 'wp_sitemaps_posts_query_args', function ( $args, $post_type ) {
	if ( 'page' !== $post_type ) {
		return $args;
	}
	$ids = array();
	foreach ( dcfs_noindex_page_slugs() as $slug ) {
		$p = get_page_by_path( $slug );
		if ( $p ) {
			$ids[] = $p->ID;
		}
	}
	if ( $ids ) {
		$args['post__not_in'] = array_merge( isset( $args['post__not_in'] ) ? (array) $args['post__not_in'] : array(), $ids );
	}
	return $args;
}, 10, 2 );

// 同一批頁面加 noindex（Yoast 的 robots 設定）
add_filter( 'wpseo_robots_array', function ( $robots ) {
	if ( is_page( dcfs_noindex_page_slugs() ) || is_author() ) {
		$robots['index'] = 'noindex';
	}
	return $robots;
} );

// 作者頁導回首頁。優先序必須早於 WordPress 內建的 redirect_canonical（10），
// 否則 ?author=1 會先被轉到 /author/帳號名稱/，帳號就從轉址網址洩漏了。
add_action( 'template_redirect', function () {
	if ( is_author() || isset( $_GET['author'] ) ) {
		wp_safe_redirect( home_url( '/' ), 301 );
		exit;
	}
}, 1 );

// REST API：未登入者不能讀使用者清單（/wp-json/wp/v2/users）。後台編輯器是登入狀態，不受影響。
add_filter( 'rest_pre_dispatch', function ( $result, $server, $request ) {
	if ( preg_match( '#^/wp/v2/users(/|$)#i', $request->get_route() ) && ! is_user_logged_in() ) {
		return new WP_Error( 'rest_forbidden', 'Authentication required.', array( 'status' => 401 ) );
	}
	return $result;
}, 10, 3 );

// oEmbed 回應裡的作者網址同樣含帳號名稱
add_filter( 'oembed_response_data', function ( $data ) {
	$data['author_url'] = home_url( '/' );
	return $data;
} );

/* =====================================================================
 * 3. 精選圖片 alt：空白時補「文章標題」（人工填寫的不覆蓋）
 * 只處理精選圖片。其他圖片沒有可靠的描述來源，維持空白，不拿檔名充數。
 * 內文圖片不經過這個 filter，要在編輯器裡人工填寫。
 * ===================================================================== */

add_filter( 'post_thumbnail_html', function ( $html, $post_id ) {
	$title = esc_attr( wp_strip_all_tags( get_the_title( $post_id ) ) );
	return preg_replace_callback( '/\salt=(["\'])\s*\1/', function () use ( $title ) {
		return ' alt="' . $title . '"';
	}, $html );
}, 10, 2 );

/* =====================================================================
 * 4. 導流到 DC Films：相關分類的文章結尾放一張情境式 CTA
 * - 只在相關分類出現；文案依分類變化，避免全站同一句錨點文字
 * - 帶 UTM，到 dcfilms.tv 的 GA 就看得到「從影製所哪一類文章來的」
 * - 點擊同時送一個 GA4 事件 dcfilms_cta_click（本站已裝 gtag）
 * ===================================================================== */

function dcfs_cta_copy( $slug ) {
	$map = array(
		'producing'     => array( '想把這些攝影、剪輯手法用在品牌影片上？', '看 DC Films 的商業攝影作品' ),
		'preproduction' => array( '有腳本、缺團隊？從前製到上片一次交給導演團隊。', '了解 DC Films 企業形象影片製作' ),
		'films'         => array( '你的品牌也需要一支廣告或 MV？', '看 DC Films 的廣告影片作品' ),
		'shooting'      => array( '想知道一支商業影片實際怎麼拍、怎麼報價？', '洽詢 DC Films 影片製作' ),
		'product-info'  => array( '器材之外，更重要的是誰來拍。', '看 DC Films 導演團隊的實拍作品' ),
		'art-designing' => array( '美術、妝髮、特效整合到一支品牌片裡是什麼樣子？', '看 DC Films 製作案例' ),
		'ai影像製作'     => array( 'AI 加實拍，讓品牌影片更快上線。', '了解 DC Films 影片製作服務' ),
	);
	return isset( $map[ $slug ] ) ? $map[ $slug ] : array( '需要專業團隊幫你拍品牌影片？', '認識 DC Films 影像製作' );
}

add_filter( 'the_content', function ( $content ) {
	if ( ! is_singular( 'post' ) || ! in_the_loop() || ! is_main_query() ) {
		return $content;
	}
	$matched = null;
	foreach ( get_the_category() as $cat ) {
		if ( in_array( urldecode( $cat->slug ), DCFS_CTA_CATEGORIES, true ) ) {
			$matched = urldecode( $cat->slug );
			break;
		}
	}
	if ( ! $matched ) {
		return $content;
	}

	list( $lead, $anchor ) = dcfs_cta_copy( $matched );
	$href = add_query_arg(
		array(
			'utm_source'   => 'dcfilmschool',
			'utm_medium'   => 'referral',
			'utm_campaign' => 'article_cta',
			'utm_content'  => rawurlencode( $matched ),
		),
		DCFILMS_URL
	);

	$box  = '<aside class="dcfs-cta" style="margin:2.5em 0 1em;padding:1.25em 1.5em;border-left:4px solid #DA3915;background:rgba(127,127,127,.08);border-radius:6px">';
	$box .= '<p style="margin:0 0 .5em;font-weight:700">' . esc_html( $lead ) . '</p>';
	$box .= '<p style="margin:0">DC Films 是台北的影片製作公司，導演親自執導企業形象片、廣告與商業攝影。 ';
	$box .= '<a href="' . esc_url( $href ) . '" target="_blank" rel="noopener" data-dcfs-cta="' . esc_attr( $matched ) . '">' . esc_html( $anchor ) . ' →</a></p>';
	$box .= '</aside>';

	return $content . $box;
}, 20 );

add_action( 'wp_footer', function () {
	if ( ! is_singular( 'post' ) ) {
		return;
	}
	?>
<script>
document.addEventListener('click',function(e){
	var a=e.target.closest&&e.target.closest('a[data-dcfs-cta]');
	if(a&&typeof gtag==='function'){gtag('event','dcfilms_cta_click',{category:a.getAttribute('data-dcfs-cta'),link_url:a.href});}
});
</script>
	<?php
} );

/* =====================================================================
 * 5. 流量相關修正
 * ===================================================================== */

// 舊文的社群分享圖：Yoast 存的還是搬站時的測試網域（已連不上），FB／LINE 分享會沒有圖。
// 圖檔在正式網域的同一路徑都在，所以只換網域。
function dcfs_fix_staging_host( $url ) {
	return is_string( $url ) ? preg_replace( '#^https?://new\.dcfilmschool\.com(?=/)#i', untrailingslashit( home_url() ), $url ) : $url;
}
add_filter( 'wpseo_opengraph_image', 'dcfs_fix_staging_host' );
add_filter( 'wpseo_twitter_image', 'dcfs_fix_staging_host' );

// meta description：文章沒有手動填寫時，取內文開頭，盡量斷在句尾。手動填寫的優先。
function dcfs_auto_description( $post ) {
	$text = has_excerpt( $post ) ? $post->post_excerpt : $post->post_content;
	$text = wp_strip_all_tags( strip_shortcodes( $text ) );
	$text = html_entity_decode( $text, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	$text = trim( preg_replace( '/[\s\x{00A0}\x{3000}]+/u', ' ', $text ) );
	if ( mb_strlen( $text ) <= 110 ) {
		return $text;
	}
	$cut = mb_substr( $text, 0, 110 );
	if ( preg_match( '/^.{50,}[。！？]/u', $cut, $m ) ) {
		return $m[0];
	}
	return mb_substr( $cut, 0, 109 ) . '…';
}
add_filter( 'wpseo_metadesc', function ( $desc ) {
	if ( trim( (string) $desc ) === '' && is_singular( 'post' ) ) {
		return dcfs_auto_description( get_queried_object() );
	}
	return $desc;
} );

// 分類／標籤頁標題去掉 Yoast 預設範本的英文「Archives」
function dcfs_strip_archives( $title ) {
	return ( is_category() || is_tag() ) ? str_replace( ' Archives', '', (string) $title ) : $title;
}
add_filter( 'wpseo_title', 'dcfs_strip_archives' );
add_filter( 'wpseo_opengraph_title', 'dcfs_strip_archives' );

// Google 字型的 CSS 被載入兩次：佈景主題用 <link>（多了 ver 參數）和 style.css 的 @import 各一次。
// 拿掉 ver 讓兩邊網址完全相同，瀏覽器就只下載一次。
add_filter( 'style_loader_src', function ( $src, $handle ) {
	return 'google-fonts' === $handle ? preg_replace( '/(?:&|&#038;|&amp;)ver=[^&]*$/', '', (string) $src ) : $src;
}, 10, 2 );

/* =====================================================================
 * 6. 頁面輸出修正（只改輸出的 HTML，不動資料庫裡的文章）
 * ===================================================================== */

// 整頁 HTML 的修正。任何一步失敗都保留原本的內容，不能讓頁面變空白。
function dcfs_fix_page_html( $html ) {
	if ( stripos( $html, '<html' ) === false ) {
		return $html;
	}

	// 閱讀進度條被佈景主題印在 <!DOCTYPE> 前面，瀏覽器會改用怪異模式（quirks mode）排版。移到 <body> 裡。
	if ( preg_match( '#^\s*(<div id="reading-progress"[^>]*>\s*</div>)\s*(?=<!DOCTYPE)#i', $html, $m ) ) {
		$fixed = preg_replace_callback( '/<body\b[^>]*>/i', function ( $b ) use ( $m ) {
			return $b[0] . "\n" . $m[1];
		}, substr( $html, strlen( $m[0] ) ), 1, $count );
		if ( null !== $fixed && 1 === $count ) {
			$html = $fixed;
		}
	}

	// 頁尾寫死的 https://dcparty.co 改成正式網址
	$fixed = preg_replace( '#(\shref=["\'])https?://dcparty\.co/?(?=["\'])#i', '${1}https://www.dcparty.co/', $html );
	return null === $fixed ? $html : $fixed;
}
add_action( 'wp', function () {
	if ( ! is_admin() && ! is_feed() ) {
		ob_start( 'dcfs_fix_page_html' );
	}
}, 0 );

// 首頁分頁：主查詢的每頁篇數和佈景主題一致，分頁列出的每一頁才打得開
add_action( 'pre_get_posts', function ( $query ) {
	if ( ! is_admin() && $query->is_main_query() && $query->is_home() ) {
		$query->set( 'posts_per_page', DCFS_HOME_PER_PAGE );
	}
} );

/* =====================================================================
 * 7. 舊站連結
 * 舊站網址是 /article/文章標題。WordPress 只會用開頭猜文章，猜不到就是 404，
 * 標題開頭相同的還會導到別篇。這裡改用完整標題去對。
 * - 內文連結：輸出時直接換成現在的文章網址，不再多繞轉址
 * - 外部網站或搜尋引擎帶進來的舊網址：301 到正確的文章
 * ===================================================================== */

// 只留文字和數字，標點、空白、全形半形、大小寫的差異都忽略
function dcfs_normalize_title( $s ) {
	if ( ! function_exists( 'mb_convert_kana' ) ) {
		return ''; // 主機沒裝 mbstring 就不比對，連結維持原樣
	}
	$s = html_entity_decode( wp_strip_all_tags( (string) $s ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	$s = mb_convert_encoding( $s, 'UTF-8', 'UTF-8' );
	$s = mb_strtolower( mb_convert_kana( $s, 'as', 'UTF-8' ), 'UTF-8' );
	return (string) preg_replace( '/[^\p{L}\p{N}]+/u', '', $s );
}

// 全站文章的標題與網址代稱索引（快取一天，文章有異動就重建）
function dcfs_title_index() {
	$index = get_transient( 'dcfs_title_index' );
	if ( is_array( $index ) ) {
		return $index;
	}
	global $wpdb;
	$index = array( 'title' => array(), 'slug' => array() );
	$rows  = $wpdb->get_results( "SELECT ID, post_title, post_name FROM {$wpdb->posts} WHERE post_type = 'post' AND post_status = 'publish' ORDER BY ID ASC" );
	foreach ( $rows as $row ) {
		$title = dcfs_normalize_title( $row->post_title );
		$slug  = dcfs_normalize_title( rawurldecode( $row->post_name ) );
		if ( '' !== $title && ! isset( $index['title'][ $title ] ) ) {
			$index['title'][ $title ] = (int) $row->ID;
		}
		if ( '' !== $slug && ! isset( $index['slug'][ $slug ] ) ) {
			$index['slug'][ $slug ] = (int) $row->ID;
		}
	}
	set_transient( 'dcfs_title_index', $index, DAY_IN_SECONDS );
	return $index;
}
foreach ( array( 'save_post_post', 'deleted_post', 'trashed_post' ) as $dcfs_hook ) {
	add_action( $dcfs_hook, function () {
		delete_transient( 'dcfs_title_index' );
	} );
}

// 舊網址 → 文章 ID；沒把握就回傳 0
function dcfs_resolve_old_url( $url ) {
	$path = html_entity_decode( (string) $url, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	for ( $i = 0; $i < 3 && preg_match( '/%[0-9a-f]{2}/i', $path ); $i++ ) {
		$path = rawurldecode( $path ); // 部分舊連結被重複編碼過
	}
	$path = preg_replace( '/%[0-9a-f]?$/i', '', $path ); // 連結尾端被截斷，留下半個編碼字元
	$path = preg_replace( '/[?#][a-z_]+=.*$/is', '', $path );
	if ( ! preg_match( '#/(?:article|preview|backend/rainlab/blog/posts/update)/(?!.*/(?:article|preview)/)(.+)$#is', $path, $m ) ) {
		return 0;
	}
	return dcfs_find_post_by_title( $m[1] );
}

// 標題（可以是舊標題，或只有前段）→ 文章 ID；沒把握就回傳 0
function dcfs_find_post_by_title( $text ) {
	$title = preg_replace( '/^延伸閱讀/u', '', dcfs_normalize_title( $text ) );
	if ( '' === $title ) {
		return 0;
	}
	$index = dcfs_title_index();
	if ( isset( $index['title'][ $title ] ) ) {
		return $index['title'][ $title ];
	}
	foreach ( DCFS_OLD_TITLES as $old => $id ) {
		if ( dcfs_normalize_title( $old ) === $title ) {
			return 'publish' === get_post_status( $id ) ? $id : 0;
		}
	}
	if ( isset( $index['slug'][ $title ] ) ) {
		return $index['slug'][ $title ];
	}
	// 連結被截斷，只剩標題前段：夠長、而且只有一篇符合才算
	if ( mb_strlen( $title ) >= 8 ) {
		$found = array();
		foreach ( $index['title'] as $full => $id ) {
			if ( 0 === strpos( (string) $full, $title ) ) {
				$found[ $id ] = true;
			}
		}
		if ( 1 === count( $found ) ) {
			return key( $found );
		}
	}
	return 0;
}

// 內文連結
function dcfs_fix_links( $content ) {
	if ( preg_match( '#/(?:article|preview|backend/rainlab)/#', $content ) ) {
		$fixed = preg_replace_callback( '#(<a\b[^>]*?\shref=)(["\'])((?:https?://(?:www\.|new\.)?dcfilmschool\.com)?/(?:article|preview|backend/rainlab)/[^"\']*)\2([^>]*>)(.*?)</a>#is', function ( $m ) {
			$id = dcfs_resolve_old_url( $m[3] );
			if ( ! $id ) {
				$id = dcfs_find_post_by_title( $m[5] ); // 網址壞了，但連結文字通常就是文章標題
			}
			if ( $id ) {
				return $m[1] . '"' . esc_url( get_permalink( $id ) ) . '"' . $m[4] . $m[5] . '</a>';
			}
			// 誤貼成舊後台網址、原始網址已遺失的連結：保留文字，拿掉連結
			return false !== strpos( $m[3], '/backend/rainlab/' ) ? $m[5] : $m[0];
		}, $content );
		$content = null === $fixed ? $content : $fixed;
	}
	if ( false !== strpos( $content, 'dcfilms.tv/' ) ) {
		$fixed = preg_replace_callback( '#(\shref=["\'])https?://(?:www\.)?dcfilms\.tv/([a-z-]+)/?(?=["\'])#i', function ( $m ) {
			$moved = DCFS_DCFILMS_MOVED;
			return isset( $moved[ $m[2] ] ) ? $m[1] . $moved[ $m[2] ] : $m[0];
		}, $content );
		$content = null === $fixed ? $content : $fixed;
	}
	return $content;
}

// 內文的 <h1> 降成 <h2>：一頁只留文章標題一個 <h1>
function dcfs_demote_h1( $content ) {
	$fixed = preg_replace( '#<(/?)h1(?=[\s>])#i', '<$1h2', $content );
	return null === $fixed ? $content : $fixed;
}

add_filter( 'the_content', function ( $content ) {
	return 'post' === get_post_type() ? dcfs_demote_h1( dcfs_fix_links( $content ) ) : $content;
}, 18 );

// 從外面連進來的舊網址。要早於 WordPress 內建的 redirect_canonical（10），否則會先被猜到別篇。
add_action( 'template_redirect', function () {
	if ( ! is_404() || empty( $_SERVER['REQUEST_URI'] ) ) {
		return;
	}
	$path = (string) strtok( wp_unslash( $_SERVER['REQUEST_URI'] ), '?' );
	// 主機的 nginx 會先把 /article/標題 轉成 /標題/，所以只有一層的網址也當成舊標題來找
	if ( preg_match( '#^/[^/]+/*$#', $path ) ) {
		$path = '/article' . $path;
	}
	$id = dcfs_resolve_old_url( $path );
	if ( $id ) {
		wp_safe_redirect( get_permalink( $id ), 301 );
		exit;
	}
}, 5 );
