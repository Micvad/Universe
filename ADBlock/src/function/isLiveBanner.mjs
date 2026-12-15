/**
 * 只匹配直播首页的横幅卡片，保留直播间内部的图片。
 * Match feed banners without inspecting images inside room cards.
 * @param {object | null} card 直播卡片 / Live feed card.
 * @returns {boolean} 是否为横幅 / Whether the card is a banner.
 */
export default function isLiveBanner(card) {
	const banner = /^(?:(?:top|big)[._-]?)?banner(?:[._-]?v\d+)?$/i;
	if (banner.test(card?.card_type)) return true;
	const data = card?.card_data;
	return Object.keys(data ?? {}).some(key => banner.test(key) && data[key] != null);
}
