(function ($) {
  "use strict";

  //load header
  $('header').load('master-header.html', function () {
    logState();
  });

  //load header
  $('footer').load('master-footer.html');

  logState();

  // Header is loaded asynchronously, so handle logout through delegation.
  $(document).on('click', '.nav-logout', function (event) {
    event.preventDefault();
    sessionStorage.removeItem('niceCareerUser');
    window.location.href = 'index.html';
  });

  //Spinner
  var spinner = function () {
    setTimeout(function () {
      if ($('#spinner').length > 0) {
        $('#spinner').removeClass('show');
      }
    }, 100);
  };
  spinner();

  //Initiate the wowjs
  new WOW().init();

  //Sticky Navbar
  $(window).scroll(function () {
    var scrollTop = $(this).scrollTop();
    var footerOffset = $('footer').offset()?.top ?? Infinity;
    var windowHeight = $(window).height();

    if (scrollTop > 300 && scrollTop + windowHeight < footerOffset) {
      $('header .sticky-top').css('top', '0px');

    } else {
      $('header .sticky-top').css('top', $('header').outerHeight() * -1);
    }
  });


  //Back to top button
  $(window).scroll(function () {
    var scrollTop = $(this).scrollTop();

    if (scrollTop > 300) {
      $('.back-to-top').fadeIn('slow').css('display', 'flex');
    } else {
      $('.back-to-top').fadeOut('slow');
    }

    if (scrollTop + $(window).height() >= ($('footer').offset()?.top ?? Infinity) - 20) {
      $('.back-to-top').css({
        position: 'absolute',
        top: $('footer').offset().top - $('.back-to-top').outerHeight() - 20
      });
    } else {
      $('.back-to-top').css({
        position: 'fixed',
        top: '',
        bottom: '4rem'
      });
    }
  });

  $('.back-to-top').click(function () {
    $('html, body').animate({
      scrollTop: 0
    }, 800, 'easeInOutExpo');
    return false;
  });

  //隱藏/顯示密碼
  $('.btn-showHidePD').click(function() {
        var $button = $(this);
        var $input = $button.siblings('input');

        // 切換 icon 和 input 類型
        $button.find('i').toggleClass('bi-eye-fill bi-eye-slash-fill');
        $input.attr('type', $input.attr('type') === 'password' ? 'text' : 'password');
    });

  //BS tooltips
  const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
  const tooltipList = [...tooltipTriggerList].map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));

  //修改BS accordion不用設定目標id
  document.querySelectorAll('.accordion-button').forEach(button => {
    var item = button.closest('.accordion-item');
    var collapseElement = item.querySelector('.accordion-collapse');

    //手動添加手風琴狀態
    button.addEventListener('click', function () {
      var bsCollapse = bootstrap.Collapse.getOrCreateInstance(collapseElement);
      bsCollapse.toggle();
    });

    //展開狀態
    collapseElement.addEventListener('show.bs.collapse', function () {
      button.classList.remove('collapsed');
      button.setAttribute('aria-expanded', 'true');
    });

    //收合狀態
    collapseElement.addEventListener('hide.bs.collapse', function () {
      button.classList.add('collapsed');
      button.setAttribute('aria-expanded', 'false');
    });
  });
	
	//如何安排測驗？modal
	$('[data-bs-target="#modal-testSchedule"]').click(function(e) {
			e.preventDefault();

			// 檢查是否已經加載了模態框
			if ($('#modal-testSchedule').length === 0) {
					// 動態載入模態框內容
					$.get('testSchedule.html', function(data) {
							$('body').append(data);
							bootstrap.Modal.getOrCreateInstance(document.getElementById('modal-testSchedule')).show();
					}).fail(function(){ alertModalDOM('测评安排说明暂时无法加载。'); });
			} else {
					// 顯示已經加載的模態框
				bootstrap.Modal.getOrCreateInstance(document.getElementById('modal-testSchedule')).show();
			}
	});
	
		//[加入/取消最愛]點擊
	function requireLoginForAction(event) {
		if (sessionStorage.getItem('niceCareerUser')) return false;
		event.preventDefault();
		const currentPage = location.pathname.split('/').pop() + location.search;
		location.href = 'login.html?next=' + encodeURIComponent(currentPage);
		return true;
	}
	$(document).on('click', '.btn-favorite', function(event){
		if (requireLoginForAction(event)) return;
		$(this).toggleClass('active'); 
		
		if ($(this).hasClass('active')) { 
			$(this).find('span').text('已加最愛');
			//收合特效
			if ($('.nav-collection').length) collectAn($(this), $('.nav-collection'));
			
			setTimeout(function() {
				//吐司推播通知
				toastDOM('成功加入最愛。'); 
			}, 100);
		} else { 
			$(this).find('span').text('加入最愛'); 
			
			setTimeout(function() {
				//吐司推播通知
				toastDOM('已取消最愛。');
			}, 100);
		}
	});
	
	//[加入/取消比較]點擊
	$(document).on('click', '.btn-compare', function(event){
		if (requireLoginForAction(event)) return;
		$(this).toggleClass('active'); 
		
		if ($(this).hasClass('active')) {  
			$(this).find('span').text('正在比較'); 
			
			//收合特效
			if ($('.compare-offcanvas').length) collectAn($(this), $('.compare-offcanvas'));
			
			setTimeout(function() {
				//吐司推播通知
				toastDOM('成功加入比較。');
			}, 100);
		} else { 
			$(this).find('span').text('加入比較'); 
			
			setTimeout(function() {
				//吐司推播通知
				toastDOM('已取消比較。');
			}, 100);
		}
	});      

})(jQuery);
