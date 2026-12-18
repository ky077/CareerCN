// Static-site account data is stored in this browser only.
(function () {
  const key = 'niceCareerAccount';
  const $ = id => document.getElementById(id);
  const value = id => ($(id)?.value || '').trim();
  const error = message => alertModalDOM(message, 'md', '确定');
  const passwordValid = password => /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,15}$/.test(password);
  const account = () => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const page = location.pathname.split('/').pop();

  if (page === 'register.html') {
    $('register')?.addEventListener('click', () => {
      const email = value('inputEmail'), password = value('inputPassword');
      if (!$("inputEmail").checkValidity() || !email || !value('inputName')) return error('请填写有效邮箱和姓名。');
      if (!passwordValid(password)) return error('密码需为 6 至 15 位英文字母与数字混合。');
      if (password !== value('inputCheckPassword')) return error('两次输入的密码不一致。');
      localStorage.setItem(key, JSON.stringify({ email, password, name: value('inputName'), school: value('inputSchool'), year: value('inputEnterYear') }));
      alertModalDOM('注册成功，现在可以登录。', 'md', '确定');
      $('ALERT_OK')?.addEventListener('click', () => location.href = 'login.html');
    });
  }
  if (page === 'login.html') {
    document.querySelector('#demoLogin')?.addEventListener('click', event => {
      event.preventDefault();
      sessionStorage.setItem('niceCareerUser', value('inputEmail') || 'demo');
      const requested = new URLSearchParams(location.search).get('next');
      const destination = requested && /^(explore\.html(?:\?filter=recommend)?|explore3\.html(?:\?code=[A-Za-z0-9]+)?|collectionFAV\.html|myRecommend\.html)$/.test(requested)
        ? requested : 'myRecommend.html';
      location.href = destination;
    });
    $('btnGetPd')?.addEventListener('click', event => {
      event.stopImmediatePropagation();
      const user = account();
      if (!user || user.email !== value('inputGetEmail')) return error('找不到此邮箱的账号。');
      location.href = 'resetPD.html';
    }, true);
  }
  if (page === 'resetPD.html') {
    const user = account();
    if (user) $('inputEmail').value = user.email;
    $('RESET')?.addEventListener('click', event => {
      event.stopImmediatePropagation();
      if (!user) return error('请先注册账号。');
      const password = value('inputPassword');
      if (!passwordValid(password) || password !== value('inputCheckPassword')) return error('请填写符合规则且一致的新密码。');
      user.password = password;
      localStorage.setItem(key, JSON.stringify(user));
      alertModalDOM('密码已更新，请重新登录。', 'md', '确定');
      $('ALERT_OK')?.addEventListener('click', () => location.href = 'login.html');
    }, true);
  }
  if (page === 'myRecommend.html') {
    const user = account();
    if (user && sessionStorage.getItem('niceCareerUser') === user.email) {
      $('inputName').value = user.name || '';
      $('inputsSchool').value = user.school || '';
      $('inputEmail').value = user.email;
    }
    document.querySelector('#modalEditUser .btn-primary')?.addEventListener('click', event => {
      if (!user) return error('请先登录。');
      const password = value('inputPassword');
      if (!value('inputName')) return error('请填写姓名。');
      if (password && (!passwordValid(password) || password !== value('inputCheckPassword'))) return error('请填写符合规则且一致的新密码。');
      event.target.removeAttribute('data-bs-dismiss');
      user.name = value('inputName'); user.school = value('inputsSchool'); user.className = value('inputClass');
      if (password) user.password = password;
      localStorage.setItem(key, JSON.stringify(user));
      bootstrap.Modal.getOrCreateInstance($('modalEditUser')).hide();
      toastDOM('个人资料已保存。');
    });
  }
  document.addEventListener('click', event => {
    if (event.target.closest('.nav-logout')) sessionStorage.removeItem('niceCareerUser');
  });
})();
