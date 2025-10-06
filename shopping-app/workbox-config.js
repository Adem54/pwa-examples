module.exports = {
	globDirectory: '.',  // <-- shopping-app kökü
  globPatterns: [
    '**/*.{html,js,css}',        // kökteki html/js/css
    'assets/**/*.{png,svg,ico}'  // assets altındaki görseller
  ],
	swDest: 'sw.js',
	ignoreURLParametersMatching: [
		/^utm_/,
		/^fbclid$/
	]
};