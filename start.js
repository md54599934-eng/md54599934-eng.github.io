
// অ্যাপ চালু
theme(+get('theme') || 0);
home();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
