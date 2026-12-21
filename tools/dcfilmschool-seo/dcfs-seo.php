<?php
/**
 * Plugin Name: DCFS SEO & Schema
 * Description: DC Film School 結構化資料（Organization / WebSite / Article / Breadcrumb）、sitemap 清理、圖片 alt 補齊，以及導流到 DC Films 的文章內 CTA。
 * Version:     1.0.0
 * Author:      DC Films
 *
 * 安裝：上傳到 wp-content/mu-plugins/dcfs-seo.php（mu-plugins 資料夾不存在就自己建），不需啟用，立即生效。
 * 移除：刪掉這個檔案即可，不會留下任何資料庫設定。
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

// 作者頁導回首頁，避免用 ?author=1 列舉帳號
add_action( 'template_redirect', function () {
	if ( is_author() ) {
		wp_safe_redirect( home_url( '/' ), 301 );
		exit;
	}
} );

/* =====================================================================
 * 3. 圖片 alt 補齊（只補空的，不覆蓋人工填寫的）
 * ===================================================================== */

add_filter( 'wp_get_attachment_image_attributes', function ( $attr, $attachment ) {
	if ( empty( $attr['alt'] ) ) {
		$parent = $attachment->post_parent ? get_the_title( $attachment->post_parent ) : '';
		$attr['alt'] = $parent ? $parent : get_the_title( $attachment );
	}
	return $attr;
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
