
(function(){
  var ft = document.querySelector('footer');
  var sp = ft && ft.querySelector('.footer-spotlight');
  if(!ft || !sp) return;
  ft.addEventListener('mousemove', function(e){
    var r = ft.getBoundingClientRect();
    sp.style.setProperty('--fsx', (e.clientX - r.left) + 'px');
    sp.style.setProperty('--fsy', (e.clientY - r.top) + 'px');
  }, { passive:true });
})();
