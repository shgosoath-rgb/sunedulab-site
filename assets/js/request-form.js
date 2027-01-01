/* ==========================================================================
   sunedu.kr 교육의뢰 네이티브 신청서 (GAS Web App 백엔드)
   - 스팸 방지: 허니팟(website) · 타임스탬프(form_ts) · 제출 중 잠금(중복 제출 방지)
   - 파일 첨부: 확장자 화이트리스트 · 10MB 제한 · Base64 전송
   - 접근성: aria-invalid · aria-describedby 오류 연결 · aria-live 상태 안내
   ========================================================================== */
(function () {
  'use strict';

  var MAX_FILE_BYTES = 10 * 1024 * 1024; /* 10MB */
  var ALLOWED_EXT = ['pdf', 'hwp', 'hwpx', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'jpg', 'jpeg', 'png'];

  var MSG = {
    ko: {
      sending: '보내는 중…',
      submit: '문의 보내기',
      org: '기관명과 담당자 성함을 적어 주세요.',
      email: '회신받으실 이메일 주소를 적어 주세요.',
      emailBad: '이메일 주소 형식을 확인해 주세요. (예: name@org.kr)',
      phoneBad: '휴대폰·직통번호 형식을 확인해 주세요.',
      topic: '희망 교육 주제를 적어 주세요.',
      inflow: '유입 경로를 선택해 주세요.',
      consent: '개인정보 수집·이용에 동의해 주세요.',
      fileExt: 'PDF · HWP · DOCX · XLS · PPT · JPG · PNG 파일만 올릴 수 있어요.',
      fileSize: '파일은 최대 10MB까지 올릴 수 있어요.',
      fileOne: '파일은 한 번에 1개만 올릴 수 있어요.',
      fileRead: '파일을 읽지 못했어요. 다른 파일로 다시 시도해 주세요.',
      fail: '잠시 문제가 생겼어요. 다시 한 번 보내 주세요. 계속 안 되면 ',
      failLink1: 'contact@sunedu.kr',
      failMid: ' 이나 ',
      failLink2: '카카오톡 채널',
      failEnd: '로 연락 주세요.'
    },
    en: {
      sending: 'Sending…',
      submit: 'Send Request',
      org: 'Please enter your organization and name.',
      email: 'Please enter your email address.',
      emailBad: 'Please check the email address format.',
      phoneBad: 'Please check the phone number format.',
      topic: 'Please tell us the topic you have in mind.',
      inflow: 'Please select how you found us.',
      consent: 'Please agree to the privacy terms.',
      fileExt: 'Only PDF, HWP, DOCX, XLS, PPT, JPG and PNG files are allowed.',
      fileSize: 'Files must be 10MB or smaller.',
      fileOne: 'Only one file can be attached.',
      fileRead: 'Could not read the file. Please try another one.',
      fail: 'Something went wrong. Please try again. If it keeps failing, ',
      failLink1: 'contact@sunedu.kr',
      failMid: ', or the ',
      failLink2: 'KakaoTalk channel',
      failEnd: '.'
    }
  };

  function extOf(name) {
    var m = /\.([a-z0-9]+)$/i.exec(String(name || ''));
    return m ? m[1].toLowerCase() : '';
  }
  function fmtSize(b) {
    if (b >= 1024 * 1024) return (b / (1024 * 1024)).toFixed(1).replace(/\.0$/, '') + 'MB';
    return Math.max(1, Math.round(b / 1024)) + 'KB';
  }

  function init(root) {
    var form = root.querySelector('.sunreq__form');
    if (!form) return;
    var lang = (form.getAttribute('data-lang') || 'ko').toLowerCase();
    var t = MSG[lang] || MSG.ko;

    var alertBox = form.querySelector('.sunreq__alert');
    var tsInput = form.querySelector('input[name="form_ts"]');
    var hp = form.querySelector('input[name="website"]');
    var submitBtn = form.querySelector('.sunreq__submit');
    var submitLabel = form.querySelector('.sunreq__submit-label');
    var doneBox = root.querySelector('.sunreq__done');
    var againBtn = root.querySelector('.sunreq__done-again');

    var fOrg = form.querySelector('#sunreqOrg');
    var fEmail = form.querySelector('#sunreqEmail');
    var fPhone = form.querySelector('#sunreqPhone');
    var fTopic = form.querySelector('#sunreqTopic');
    var fInflow = form.querySelector('#sunreqInflow');
    var fConsent = form.querySelector('#sunreqConsent');

    var fileInput = form.querySelector('#sunreqFile');
    var fileZone = form.querySelector('#sunreqFileZone');
    var fileEmpty = form.querySelector('#sunreqFileEmpty');
    var filePicked = form.querySelector('#sunreqFilePicked');
    var fileName = form.querySelector('#sunreqFileName');
    var fileSize = form.querySelector('#sunreqFileSize');
    var fileBtn = form.querySelector('#sunreqFileBtn');
    var fileRemove = form.querySelector('#sunreqFileRemove');
    var fileErr = form.querySelector('#sunreqFileErr');
    var fileField = fileErr ? fileErr.closest('.sunreq__field') : null;

    var currentFile = null;
    var busy = false;

    if (tsInput) tsInput.value = String(Date.now());

    function fieldOf(el) { return el ? el.closest('.sunreq__field') : null; }
    function errOf(field) { return field ? field.querySelector('.sunreq__err') : null; }

    function setError(field, msg) {
      if (!field) return;
      var box = errOf(field);
      field.classList.add('is-invalid');
      if (box) { box.textContent = msg; box.hidden = false; }
      var ctl = field.querySelector('.sunreq__input, .sunreq__textarea, .sunreq__select');
      if (ctl) ctl.setAttribute('aria-invalid', 'true');
    }
    function clearError(field) {
      if (!field) return;
      var box = errOf(field);
      field.classList.remove('is-invalid');
      if (box) { box.textContent = ''; box.hidden = true; }
      var ctl = field.querySelector('.sunreq__input, .sunreq__textarea, .sunreq__select');
      if (ctl) ctl.removeAttribute('aria-invalid');
    }

    /* ---- 파일 첨부 ---- */
    function showFileErr(msg) {
      if (fileErr) { fileErr.textContent = msg; fileErr.hidden = false; }
      if (fileField) fileField.classList.add('is-invalid');
    }
    function clearFileErr() {
      if (fileErr) { fileErr.textContent = ''; fileErr.hidden = true; }
      if (fileField) fileField.classList.remove('is-invalid');
    }
    function setFile(file) {
      clearFileErr();
      if (!file) return;
      var ext = extOf(file.name);
      if (ALLOWED_EXT.indexOf(ext) === -1) { showFileErr(t.fileExt); return; }
      if (file.size > MAX_FILE_BYTES) { showFileErr(t.fileSize); return; }
      if (file.size === 0) { showFileErr(t.fileRead); return; }
      currentFile = file;
      if (fileName) fileName.textContent = file.name;
      if (fileSize) fileSize.textContent = fmtSize(file.size);
      if (fileEmpty) fileEmpty.hidden = true;
      if (filePicked) filePicked.hidden = false;
    }
    function clearFile() {
      currentFile = null;
      if (fileInput) fileInput.value = '';
      if (fileEmpty) fileEmpty.hidden = false;
      if (filePicked) filePicked.hidden = true;
      clearFileErr();
      if (fileBtn) fileBtn.focus();
    }

    if (fileBtn && fileInput) fileBtn.addEventListener('click', function () { fileInput.click(); });
    if (fileInput) {
      fileInput.addEventListener('change', function () {
        if (fileInput.files && fileInput.files[0]) setFile(fileInput.files[0]);
      });
    }
    if (fileRemove) fileRemove.addEventListener('click', clearFile);
    if (fileZone) {
      ['dragenter', 'dragover'].forEach(function (ev) {
        fileZone.addEventListener(ev, function (e) {
          e.preventDefault(); e.stopPropagation();
          fileZone.classList.add('is-dragover');
        });
      });
      ['dragleave', 'dragend'].forEach(function (ev) {
        fileZone.addEventListener(ev, function (e) {
          e.preventDefault(); e.stopPropagation();
          fileZone.classList.remove('is-dragover');
        });
      });
      fileZone.addEventListener('drop', function (e) {
        e.preventDefault(); e.stopPropagation();
        fileZone.classList.remove('is-dragover');
        var files = e.dataTransfer && e.dataTransfer.files;
        if (files && files.length > 1) { showFileErr(t.fileOne); return; }
        if (files && files[0]) setFile(files[0]);
      });
    }

    /* ---- 입력 시 오류 지우기 ---- */
    [[fOrg, 'org'], [fEmail, 'email'], [fPhone, 'phone'], [fTopic, 'topic']].forEach(function (pair) {
      var input = pair[0];
      if (!input) return;
      input.addEventListener('input', function () { clearError(fieldOf(input)); });
    });
    if (fConsent) {
      fConsent.addEventListener('change', function () { clearError(fieldOf(fConsent)); });
    }

    /* 유입 경로(필수) — 비어 있으면 placeholder 색으로, 고르면 오류 해제 */
    function syncInflow() {
      if (!fInflow) return;
      fInflow.classList.toggle('is-empty', !fInflow.value);
    }
    if (fInflow) {
      syncInflow();
      fInflow.addEventListener('change', function () {
        syncInflow();
        if (fInflow.value) clearError(fieldOf(fInflow));
      });
    }

    /* ---- 검증 ---- */
    var CONTACT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var CONTACT_PHONE = /^[0-9+\-()\s]{8,20}$/;

    function validate() {
      var ok = true;
      var firstBad = null;

      clearError(fieldOf(fOrg)); clearError(fieldOf(fEmail)); clearError(fieldOf(fPhone)); clearError(fieldOf(fTopic));
      clearError(fieldOf(fInflow)); clearError(fieldOf(fConsent));

      if (!fOrg.value.trim()) { setError(fieldOf(fOrg), t.org); ok = false; firstBad = firstBad || fOrg; }
      var ev = fEmail.value.trim();
      if (!ev) { setError(fieldOf(fEmail), t.email); ok = false; firstBad = firstBad || fEmail; }
      else if (!CONTACT_EMAIL.test(ev)) { setError(fieldOf(fEmail), t.emailBad); ok = false; firstBad = firstBad || fEmail; }
      var pv = fPhone.value.trim();
      if (pv && !CONTACT_PHONE.test(pv)) { setError(fieldOf(fPhone), t.phoneBad); ok = false; firstBad = firstBad || fPhone; }
      if (!fTopic.value.trim()) { setError(fieldOf(fTopic), t.topic); ok = false; firstBad = firstBad || fTopic; }
      if (fInflow && !fInflow.value) { setError(fieldOf(fInflow), t.inflow); ok = false; firstBad = firstBad || fInflow; }
      if (fConsent && !fConsent.checked) { setError(fieldOf(fConsent), t.consent); ok = false; firstBad = firstBad || fConsent; }

      if (!ok) {
        showAlert(null);
        if (firstBad && firstBad.focus) {
          try { firstBad.focus({ preventScroll: false }); } catch (e) { firstBad.focus(); }
        }
      }
      return ok;
    }

    /* ---- 상태 알림 ---- */
    function showAlert(html) {
      if (!alertBox) return;
      if (!html) { alertBox.hidden = true; alertBox.textContent = ''; return; }
      alertBox.innerHTML = html;
      alertBox.hidden = false;
    }
    function failAlert() {
      var a = ' href="mailto:contact@sunedu.kr"';
      var b = ' href="https://pf.kakao.com/_KxoSws" target="_blank" rel="noopener"';
      return t.fail + '<a' + a + '>' + t.failLink1 + '</a>' + t.failMid + '<a' + b + '>' + t.failLink2 + '</a>' + t.failEnd;
    }

    function setBusy(on) {
      busy = on;
      if (!submitBtn) return;
      submitBtn.disabled = on;
      submitBtn.classList.toggle('is-loading', on);
      submitBtn.setAttribute('aria-busy', on ? 'true' : 'false');
      if (submitLabel) submitLabel.textContent = on ? t.sending : t.submit;
    }

    function showDone() {
      if (form) form.hidden = true;
      if (doneBox) {
        doneBox.hidden = false;
        try { doneBox.focus({ preventScroll: false }); } catch (e) { doneBox.focus(); }
      }
    }

    function readFileBase64(file, cb, onErr) {
      var reader = new FileReader();
      reader.onload = function () {
        var s = String(reader.result || '');
        var i = s.indexOf(',');
        cb(i >= 0 ? s.slice(i + 1) : s);
      };
      reader.onerror = function () { onErr(); };
      reader.readAsDataURL(file);
    }

    function endpointOf() {
      return form.getAttribute('data-endpoint') || window.SUNREQ_ENDPOINT || '';
    }

    function submitPayload(payload) {
      var url = endpointOf();
      if (!url) return Promise.reject(new Error('no endpoint'));
      return fetch(url, {
        method: 'POST',
        /* text/plain → CORS 프리플라이트 없이 GAS doPost로 전달 */
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow'
      }).then(function (res) {
        return res.text().then(function (txt) {
          var data = null;
          try { data = JSON.parse(txt); } catch (e) {}
          if (!res.ok) throw new Error('http ' + res.status);
          if (!data || data.ok !== true) throw new Error('server rejected');
          return data;
        });
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;

      /* 허니팟에 봇이 값을 채웠으면 조용히 성공 화면 (서버로 보내지 않음) */
      if (hp && hp.value.trim() !== '') { showDone(); return; }

      if (!validate()) return;

      var payload = {
        website: '',
        form_ts: tsInput ? tsInput.value : String(Date.now()),
        lang: lang,
        source: form.getAttribute('data-source') || 'sunedu.kr',
        page_url: location.href,
        org: fOrg.value.trim(),
        email: fEmail.value.trim(),
        phone: fPhone.value.trim(),
        topic: fTopic.value.trim(),
        schedule: (form.querySelector('#sunreqSchedule') || {}).value || '',
        time: (form.querySelector('#sunreqTime') || {}).value.trim(),
        notes: (form.querySelector('#sunreqNotes') || {}).value || '',
        inflow: fInflow ? String(fInflow.value).slice(0, 40) : '',
        consent: fConsent.checked ? '동의합니다' : '',
        attachment: null
      };

      showAlert(null);
      setBusy(true);

      var go = function () {
        submitPayload(payload).then(function () {
          setBusy(false);
          showDone();
        }).catch(function () {
          setBusy(false);
          showAlert(failAlert());
          if (alertBox && alertBox.scrollIntoView) {
            try { alertBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (err) {}
          }
        });
      };

      if (currentFile) {
        readFileBase64(currentFile, function (b64) {
          payload.attachment = {
            name: currentFile.name,
            type: currentFile.type || '',
            size: currentFile.size,
            data: b64
          };
          go();
        }, function () {
          setBusy(false);
          showFileErr(t.fileRead);
        });
      } else {
        go();
      }
    });

    if (againBtn) {
      againBtn.addEventListener('click', function () {
        form.reset();
        syncInflow();
        currentFile = null;
        if (fileEmpty) fileEmpty.hidden = false;
        if (filePicked) filePicked.hidden = true;
        clearFileErr();
        if (tsInput) tsInput.value = String(Date.now());
        if (doneBox) doneBox.hidden = true;
        if (form) form.hidden = false;
        showAlert(null);
        if (fOrg) fOrg.focus();
      });
    }

    /* 자동 테스트/미리보기용 핸들 (사이트 동작에는 쓰이지 않음) */
    window.SunReqForm = {
      setFile: setFile,
      clearFile: clearFile,
      showDone: showDone,
      showFail: function () { showAlert(failAlert()); },
      setBusy: setBusy
    };
  }

  function boot() {
    var nodes = document.querySelectorAll('.sunreq');
    for (var i = 0; i < nodes.length; i++) init(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
