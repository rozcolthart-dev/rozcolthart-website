// Figures that change: edit them here and every page updates.
// The same figures are also written into each page, so the site still reads correctly if this file fails to load.
window.ROZ = {
  sales: '$350M+',              // cumulative real estate transaction value, short form
  'sales-words': '$350 million', // the same figure written out in sentences
  years: '25+',                 // years of commercial and hospitality experience
  followers: '61K',             // Instagram followers, rounded
  'followers-exact': '60.9K',   // Instagram followers as Instagram shows them
  places: '86'                  // countries and territories on the map
};
document.querySelectorAll('[data-site]').forEach(function (el) {
  var v = window.ROZ[el.getAttribute('data-site')];
  if (v) el.textContent = v;
});
