/**
 * The Blogs page shares the site's card. It needs its own file because the page sets its own openGraph, which
 * replaces the layout's (image included); posts have their own card in [slug]/opengraph-image.tsx.
 */
export { default, alt, size, contentType } from "../opengraph-image";
