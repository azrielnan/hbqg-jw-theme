// ==UserScript==
// @name         墨的UI美化版 - 华北理工大学轻工学院教务高级美化
// @namespace    https://jws.qgxy.cn/
// @version      1.0.0
// @description  独立的 Liquid Glass 教务系统高级 UI 美化脚本。单独安装时直接生效；与墨的小巧思助手同时安装时，跟随助手里的「界面美化」开关。
// @author       墨
// @license      Apache-2.0
// @include      https://jws.qgxy.cn/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  var STYLE_ID = 'hbqg-pro-ui-style';
  var ROOT_CLASS = 'hbqg-pro-ui';
  var THEME_KEY = 'hbqg-pro-ui-theme';
  var SWITCHER_COLLAPSED_KEY = 'hbqg-style-switcher-collapsed';
  var THEME_CLASSES = ['hbqg-theme-glass', 'hbqg-theme-sketch', 'hbqg-theme-oled', 'hbqg-theme-anti', 'hbqg-theme-clay', 'hbqg-theme-ink', 'hbqg-theme-pointer'];
  var LAST_ENABLED = null;
  var ENHANCE_TIMER = null;

  function readIdbStore() {
    return new Promise(function (resolve) {
      if (!window.indexedDB) {
        resolve(null);
        return;
      }

      var request = indexedDB.open('localforage');
      var finished = false;
      var timer = setTimeout(function () {
        if (!finished) {
          finished = true;
          resolve(null);
        }
      }, 900);

      request.onerror = function () {
        if (!finished) {
          finished = true;
          clearTimeout(timer);
          resolve(null);
        }
      };

      request.onsuccess = function () {
        if (finished) return;
        var db = request.result;
        if (!db.objectStoreNames.contains('keyvaluepairs')) {
          finished = true;
          clearTimeout(timer);
          db.close();
          resolve(null);
          return;
        }

        var tx = db.transaction('keyvaluepairs', 'readonly');
        var store = tx.objectStore('keyvaluepairs');
        var get = store.get('sua_store');

        get.onerror = function () {
          if (!finished) {
            finished = true;
            clearTimeout(timer);
            db.close();
            resolve(null);
          }
        };

        get.onsuccess = function () {
          if (!finished) {
            finished = true;
            clearTimeout(timer);
            db.close();
            resolve(get.result || null);
          }
        };
      };
    });
  }

  function readLocalStorageStore() {
    var keys = ['localforage/sua_store', 'sua_store'];
    for (var i = 0; i < keys.length; i++) {
      var raw = localStorage.getItem(keys[i]);
      if (!raw) continue;
      try {
        return JSON.parse(raw);
      } catch (error) {
        continue;
      }
    }
    return null;
  }

  function extractBeautifyState(store) {
    var payload = store &&
      store.state &&
      store.state.data &&
      store.state.data.pluginEnabledStates &&
      store.state.data.pluginEnabledStates.payload;

    if (payload && Object.prototype.hasOwnProperty.call(payload, 'beautify')) {
      return !!payload.beautify;
    }

    return null;
  }

  function getAssistantBeautifyState() {
    return readIdbStore().then(function (idbStore) {
      var state = extractBeautifyState(idbStore);
      if (state !== null) return state;
      return extractBeautifyState(readLocalStorageStore());
    }).catch(function () {
      return extractBeautifyState(readLocalStorageStore());
    });
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      ':root{',
      '  --hbqg-surface:#ffffff;',
      '  --hbqg-surface-soft:#f7f9fb;',
      '  --hbqg-surface-tint:#eef6f7;',
      '  --hbqg-glass:rgba(255,255,255,.42);',
      '  --hbqg-glass-strong:rgba(255,255,255,.62);',
      '  --hbqg-glass-border:rgba(255,255,255,.58);',
      '  --hbqg-glass-shadow:0 24px 70px rgba(27,39,64,.18),inset 0 1px 0 rgba(255,255,255,.72);',
      '  --hbqg-text:#18212f;',
      '  --hbqg-muted:#647083;',
      '  --hbqg-border:rgba(37,52,75,.13);',
      '  --hbqg-primary:#2457d6;',
      '  --hbqg-primary-strong:#153b9f;',
      '  --hbqg-teal:#0f8b8d;',
      '  --hbqg-coral:#d86b4a;',
      '  --hbqg-success:#23805f;',
      '  --hbqg-warning:#a66413;',
      '  --hbqg-danger:#c83f4d;',
      '  --hbqg-radius-sm:6px;',
      '  --hbqg-radius-md:8px;',
      '  --hbqg-shadow-sm:0 1px 2px rgba(16,24,40,.05);',
      '  --hbqg-shadow-md:0 12px 32px rgba(27,39,64,.10);',
      '  --hbqg-shadow-lg:0 22px 54px rgba(27,39,64,.14);',
      '  --hbqg-font:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",Arial,sans-serif;',
      '}',
      '',
      'html.' + ROOT_CLASS + '{background:var(--hbqg-surface-soft);}',
      'html.' + ROOT_CLASS + ' body{',
      '  min-height:100vh;',
      '  background:',
      '    linear-gradient(180deg,rgba(255,255,255,.78),rgba(240,245,248,.72) 42%,rgba(229,237,242,.86)),',
      '    linear-gradient(120deg,rgba(36,87,214,.18),rgba(15,139,141,.16) 44%,rgba(216,107,74,.14)),',
      '    linear-gradient(32deg,#eaf1ff,#effaf8 46%,#fff1ea);',
      '  color:var(--hbqg-text);',
      '  font-family:var(--hbqg-font);',
      '  letter-spacing:0;',
      '  text-rendering:optimizeLegibility;',
      '  -webkit-font-smoothing:antialiased;',
      '}',
      '',
      'html.' + ROOT_CLASS + ' a{color:var(--hbqg-primary);text-decoration:none;}',
      'html.' + ROOT_CLASS + ' a:hover{text-decoration:none;color:var(--hbqg-primary-strong);}',
      'html.' + ROOT_CLASS + ' a:focus-visible,',
      'html.' + ROOT_CLASS + ' button:focus-visible,',
      'html.' + ROOT_CLASS + ' input:focus-visible,',
      'html.' + ROOT_CLASS + ' select:focus-visible,',
      'html.' + ROOT_CLASS + ' textarea:focus-visible{',
      '  outline:3px solid rgba(36,87,214,.26)!important;',
      '  outline-offset:2px!important;',
      '}',
      '',
      'html.' + ROOT_CLASS + ' #navbar,',
      'html.' + ROOT_CLASS + ' .navbar,',
      'html.' + ROOT_CLASS + ' .navbar-container{',
      '  background:rgba(255,255,255,.38)!important;',
      '  color:var(--hbqg-text)!important;',
      '  border:1px solid rgba(255,255,255,.46)!important;',
      '  box-shadow:var(--hbqg-glass-shadow)!important;',
      '  backdrop-filter:saturate(1.25) blur(12px);',
      '  -webkit-backdrop-filter:saturate(1.25) blur(12px);',
      '}',
      'html.' + ROOT_CLASS + ' .navbar .navbar-brand,',
      'html.' + ROOT_CLASS + ' .navbar a{color:var(--hbqg-text)!important;}',
      'html.' + ROOT_CLASS + ' .navbar .navbar-brand{font-weight:700;}',
      'html.' + ROOT_CLASS + ' .login-layout,',
      'html.' + ROOT_CLASS + ' body.login-layout{',
      '  background:',
      '    linear-gradient(180deg,rgba(255,255,255,.92),rgba(240,245,248,.98)),',
      '    linear-gradient(120deg,rgba(36,87,214,.10),rgba(15,139,141,.08) 55%,rgba(216,107,74,.07))!important;',
      '}',
      'html.' + ROOT_CLASS + ' #login-box,',
      'html.' + ROOT_CLASS + ' #formContent,',
      'html.' + ROOT_CLASS + ' .login-container .position-relative{',
      '  border:1px solid var(--hbqg-glass-border)!important;',
      '  border-radius:18px!important;',
      '  background:linear-gradient(145deg,rgba(255,255,255,.62),rgba(255,255,255,.30))!important;',
      '  box-shadow:var(--hbqg-glass-shadow)!important;',
      '  overflow:hidden;',
      '  backdrop-filter:saturate(1.35) blur(14px);',
      '  -webkit-backdrop-filter:saturate(1.35) blur(14px);',
      '}',
      'html.' + ROOT_CLASS + ' .login-container h1,',
      'html.' + ROOT_CLASS + ' #login-box h1{color:var(--hbqg-text)!important;font-weight:800;}',
      '',
      'html.' + ROOT_CLASS + ' #sidebar,',
      'html.' + ROOT_CLASS + ' .sidebar,',
      'html.' + ROOT_CLASS + ' .sidebar-shortcuts{',
      '  background:rgba(255,255,255,.34)!important;',
      '  border-color:var(--hbqg-glass-border)!important;',
      '  box-shadow:inset -1px 0 0 rgba(255,255,255,.42),12px 0 34px rgba(27,39,64,.08)!important;',
      '  backdrop-filter:saturate(1.2) blur(10px);',
      '  -webkit-backdrop-filter:saturate(1.2) blur(10px);',
      '}',
      'html.' + ROOT_CLASS + ' .nav-list>li{border-color:transparent!important;}',
      'html.' + ROOT_CLASS + ' .nav-list>li>a{',
      '  min-height:42px;',
      '  margin:3px 8px;',
      '  border-radius:12px;',
      '  color:#344054!important;',
      '  background:transparent!important;',
      '  line-height:42px;',
      '}',
      'html.' + ROOT_CLASS + ' .nav-list>li>a:hover,',
      'html.' + ROOT_CLASS + ' .nav-list>li.open>a,',
      'html.' + ROOT_CLASS + ' .nav-list>li.active>a{',
      '  background:linear-gradient(135deg,rgba(255,255,255,.72),rgba(255,255,255,.34)),linear-gradient(135deg,rgba(36,87,214,.18),rgba(15,139,141,.12))!important;',
      '  color:var(--hbqg-primary-strong)!important;',
      '  box-shadow:inset 0 1px 0 rgba(255,255,255,.76),0 10px 26px rgba(27,39,64,.10)!important;',
      '}',
      'html.' + ROOT_CLASS + ' .nav-list>li.active>a:after{border-right-color:var(--hbqg-primary)!important;}',
      'html.' + ROOT_CLASS + ' .submenu{background:transparent!important;border-color:transparent!important;}',
      'html.' + ROOT_CLASS + ' .submenu>li>a{margin:2px 12px 2px 24px;border-radius:var(--hbqg-radius-sm);color:#526071!important;}',
      'html.' + ROOT_CLASS + ' .submenu>li>a:hover{background:rgba(36,87,214,.08)!important;color:var(--hbqg-primary-strong)!important;}',
      '',
      'html.' + ROOT_CLASS + ' .main-container,',
      'html.' + ROOT_CLASS + ' .main-content{background:transparent!important;}',
      'html.' + ROOT_CLASS + ' .page-content{',
      '  margin:14px;',
      '  padding:20px!important;',
      '  border-radius:18px;',
      '  background:linear-gradient(145deg,rgba(255,255,255,.58),rgba(255,255,255,.30))!important;',
      '  box-shadow:var(--hbqg-glass-shadow);',
      '  border:1px solid var(--hbqg-glass-border);',
      '}',
      'html.' + ROOT_CLASS + ' .breadcrumbs{',
      '  margin:0 14px;',
      '  border:1px solid var(--hbqg-glass-border)!important;',
      '  border-radius:0 0 14px 14px;',
      '  background:rgba(255,255,255,.44)!important;',
      '  box-shadow:0 12px 34px rgba(27,39,64,.09),inset 0 1px 0 rgba(255,255,255,.72);',
      '  backdrop-filter:saturate(1.15) blur(8px);',
      '  -webkit-backdrop-filter:saturate(1.15) blur(8px);',
      '}',
      'html.' + ROOT_CLASS + ' .page-header{',
      '  margin:0 0 18px;',
      '  padding:0 0 14px;',
      '  border-bottom:1px solid var(--hbqg-border)!important;',
      '}',
      'html.' + ROOT_CLASS + ' .page-header h1{',
      '  color:var(--hbqg-text)!important;',
      '  font-weight:750;',
      '  font-size:24px;',
      '  line-height:1.25;',
      '}',
      'html.' + ROOT_CLASS + ' .page-header h1 small{color:var(--hbqg-muted)!important;font-size:14px;}',
      '',
      'html.' + ROOT_CLASS + ' .widget-box,',
      'html.' + ROOT_CLASS + ' .panel,',
      'html.' + ROOT_CLASS + ' .box,',
      'html.' + ROOT_CLASS + ' .profile-user-info,',
      'html.' + ROOT_CLASS + ' .tab-content{',
      '  border:1px solid var(--hbqg-glass-border)!important;',
      '  border-radius:14px!important;',
      '  background:linear-gradient(145deg,rgba(255,255,255,.62),rgba(255,255,255,.34))!important;',
      '  box-shadow:0 14px 36px rgba(27,39,64,.10),inset 0 1px 0 rgba(255,255,255,.76)!important;',
      '  overflow:hidden;',
      '}',
      'html.' + ROOT_CLASS + ' .widget-header,',
      'html.' + ROOT_CLASS + ' .panel-heading{',
      '  min-height:42px;',
      '  border-color:rgba(255,255,255,.48)!important;',
      '  background:linear-gradient(180deg,rgba(255,255,255,.76),rgba(255,255,255,.34))!important;',
      '  color:var(--hbqg-text)!important;',
      '}',
      'html.' + ROOT_CLASS + ' .widget-title,',
      'html.' + ROOT_CLASS + ' .panel-title{font-weight:700;color:var(--hbqg-text)!important;}',
      '',
      'html.' + ROOT_CLASS + ' table,',
      'html.' + ROOT_CLASS + ' .table{',
      '  border-collapse:separate!important;',
      '  border-spacing:0;',
      '  color:var(--hbqg-text);',
      '}',
      'html.' + ROOT_CLASS + ' .table>thead>tr>th,',
      'html.' + ROOT_CLASS + ' table>thead>tr>th{',
      '  position:relative;',
      '  background:linear-gradient(180deg,rgba(255,255,255,.78),rgba(235,243,248,.60))!important;',
      '  color:#344054!important;',
      '  font-size:13px;',
      '  font-weight:750;',
      '  border-color:var(--hbqg-border)!important;',
      '  white-space:nowrap;',
      '}',
      'html.' + ROOT_CLASS + ' .table>tbody>tr>td,',
      'html.' + ROOT_CLASS + ' table>tbody>tr>td{',
      '  border-color:rgba(37,52,75,.09)!important;',
      '  vertical-align:middle!important;',
      '}',
      'html.' + ROOT_CLASS + ' .table-striped>tbody>tr:nth-of-type(odd)>td,',
      'html.' + ROOT_CLASS + ' table>tbody>tr:nth-child(odd)>td{background-color:rgba(247,249,251,.58)!important;}',
      'html.' + ROOT_CLASS + ' .table-hover>tbody>tr:hover>td,',
      'html.' + ROOT_CLASS + ' table>tbody>tr:hover>td{background-color:rgba(36,87,214,.07)!important;}',
      '',
      'html.' + ROOT_CLASS + ' .btn{',
      '  min-height:32px;',
      '  border-radius:var(--hbqg-radius-sm)!important;',
      '  border:1px solid var(--hbqg-border)!important;',
      '  box-shadow:inset 0 1px 0 rgba(255,255,255,.70),0 10px 24px rgba(27,39,64,.10)!important;',
      '  font-weight:650;',
      '  background-image:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,0));',
      '  transition:background-color .16s ease,border-color .16s ease,box-shadow .16s ease,transform .16s ease;',
      '}',
      'html.' + ROOT_CLASS + ' .btn:hover{transform:translateY(-1px);box-shadow:0 8px 20px rgba(27,39,64,.12)!important;}',
      'html.' + ROOT_CLASS + ' .btn:active{transform:translateY(0);box-shadow:var(--hbqg-shadow-sm)!important;}',
      'html.' + ROOT_CLASS + ' .btn-primary,',
      'html.' + ROOT_CLASS + ' .btn-info{background:var(--hbqg-primary)!important;border-color:var(--hbqg-primary)!important;color:#fff!important;}',
      'html.' + ROOT_CLASS + ' .btn-success{background:var(--hbqg-success)!important;border-color:var(--hbqg-success)!important;color:#fff!important;}',
      'html.' + ROOT_CLASS + ' .btn-warning{background:var(--hbqg-warning)!important;border-color:var(--hbqg-warning)!important;color:#fff!important;}',
      'html.' + ROOT_CLASS + ' .btn-danger{background:var(--hbqg-danger)!important;border-color:var(--hbqg-danger)!important;color:#fff!important;}',
      '',
      'html.' + ROOT_CLASS + ' input[type="text"],',
      'html.' + ROOT_CLASS + ' input[type="password"],',
      'html.' + ROOT_CLASS + ' input[type="number"],',
      'html.' + ROOT_CLASS + ' select,',
      'html.' + ROOT_CLASS + ' textarea,',
      'html.' + ROOT_CLASS + ' .form-control{',
      '  min-height:34px;',
      '  border-radius:var(--hbqg-radius-sm)!important;',
      '  border:1px solid var(--hbqg-border)!important;',
      '  background:rgba(255,255,255,.68)!important;',
      '  color:var(--hbqg-text)!important;',
      '  box-shadow:inset 0 1px 0 rgba(255,255,255,.76),0 6px 18px rgba(27,39,64,.06)!important;',
      '  transition:border-color .16s ease,box-shadow .16s ease,background-color .16s ease;',
      '}',
      'html.' + ROOT_CLASS + ' input:focus,',
      'html.' + ROOT_CLASS + ' select:focus,',
      'html.' + ROOT_CLASS + ' textarea:focus,',
      'html.' + ROOT_CLASS + ' .form-control:focus{',
      '  border-color:rgba(36,87,214,.58)!important;',
      '  box-shadow:0 0 0 4px rgba(36,87,214,.12)!important;',
      '}',
      '',
      'html.' + ROOT_CLASS + ' .label,',
      'html.' + ROOT_CLASS + ' .badge{',
      '  border-radius:999px;',
      '  padding:.28em .62em;',
      '  font-weight:700;',
      '}',
      'html.' + ROOT_CLASS + ' .label-info,html.' + ROOT_CLASS + ' .badge-info{background:rgba(36,87,214,.12)!important;color:var(--hbqg-primary-strong)!important;}',
      'html.' + ROOT_CLASS + ' .label-success,html.' + ROOT_CLASS + ' .badge-success{background:rgba(35,128,95,.12)!important;color:var(--hbqg-success)!important;}',
      'html.' + ROOT_CLASS + ' .label-warning,html.' + ROOT_CLASS + ' .badge-warning{background:rgba(166,100,19,.12)!important;color:var(--hbqg-warning)!important;}',
      'html.' + ROOT_CLASS + ' .label-danger,html.' + ROOT_CLASS + ' .badge-danger{background:rgba(200,63,77,.12)!important;color:var(--hbqg-danger)!important;}',
      '',
      'html.' + ROOT_CLASS + ' .nav-tabs{border-color:var(--hbqg-border)!important;}',
      'html.' + ROOT_CLASS + ' .nav-tabs>li>a{',
      '  border-radius:var(--hbqg-radius-sm) var(--hbqg-radius-sm) 0 0!important;',
      '  color:var(--hbqg-muted)!important;',
      '  font-weight:650;',
      '}',
      'html.' + ROOT_CLASS + ' .nav-tabs>li.active>a,',
      'html.' + ROOT_CLASS + ' .nav-tabs>li>a:hover{',
      '  color:var(--hbqg-primary-strong)!important;',
      '  background:var(--hbqg-surface)!important;',
      '  border-color:var(--hbqg-border)!important;',
      '}',
      '',
      'html.' + ROOT_CLASS + ' .alert{',
      '  border-radius:var(--hbqg-radius-md)!important;',
      '  border:1px solid var(--hbqg-border)!important;',
      '  box-shadow:var(--hbqg-shadow-sm)!important;',
      '}',
      'html.' + ROOT_CLASS + ' .modal-content{border:0!important;border-radius:10px!important;box-shadow:var(--hbqg-shadow-lg)!important;}',
      'html.' + ROOT_CLASS + ' .modal-header,html.' + ROOT_CLASS + ' .modal-footer{border-color:var(--hbqg-border)!important;}',
      '',
      'html.' + ROOT_CLASS + ' .el-card,',
      'html.' + ROOT_CLASS + ' .el-message-box,',
      'html.' + ROOT_CLASS + ' .el-dialog{',
      '  border:1px solid var(--hbqg-border)!important;',
      '  border-radius:var(--hbqg-radius-md)!important;',
      '  box-shadow:var(--hbqg-shadow-md)!important;',
      '}',
      'html.' + ROOT_CLASS + ' .el-card__header,',
      'html.' + ROOT_CLASS + ' .el-dialog__header{border-color:var(--hbqg-border)!important;background:linear-gradient(180deg,#fff,#f7f9fb)!important;}',
      'html.' + ROOT_CLASS + ' .el-button{border-radius:var(--hbqg-radius-sm)!important;font-weight:650!important;}',
      'html.' + ROOT_CLASS + ' .el-button--primary{background:var(--hbqg-primary)!important;border-color:var(--hbqg-primary)!important;}',
      'html.' + ROOT_CLASS + ' .el-input__inner,',
      'html.' + ROOT_CLASS + ' .el-textarea__inner,',
      'html.' + ROOT_CLASS + ' .el-select .el-input__inner{',
      '  border-radius:var(--hbqg-radius-sm)!important;',
      '  border-color:var(--hbqg-border)!important;',
      '}',
      'html.' + ROOT_CLASS + ' .el-input__inner:focus,',
      'html.' + ROOT_CLASS + ' .el-textarea__inner:focus{border-color:rgba(36,87,214,.58)!important;box-shadow:0 0 0 4px rgba(36,87,214,.12)!important;}',
      'html.' + ROOT_CLASS + ' .el-table th{background:#f3f6f8!important;color:#344054!important;}',
      'html.' + ROOT_CLASS + ' .el-table td,html.' + ROOT_CLASS + ' .el-table th.is-leaf{border-color:rgba(37,52,75,.09)!important;}',
      '',
      'html.' + ROOT_CLASS + ' .hbqg-pro-brand-mark{',
      '  display:inline-flex;',
      '  align-items:center;',
      '  gap:8px;',
      '  min-height:30px;',
      '  margin-left:10px;',
      '  padding:0 10px;',
      '  border:1px solid rgba(36,87,214,.16);',
      '  border-radius:999px;',
      '  background:rgba(255,255,255,.68);',
      '  color:var(--hbqg-primary-strong);',
      '  font-size:12px;',
      '  font-weight:750;',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-pro-brand-mark:before{',
      '  content:"";',
      '  width:8px;',
      '  height:8px;',
      '  border-radius:50%;',
      '  background:linear-gradient(135deg,var(--hbqg-primary),var(--hbqg-teal));',
      '}',
      '',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher{',
      '  position:fixed;',
      '  right:18px;',
      '  bottom:18px;',
      '  z-index:2147483000;',
      '  display:flex;',
      '  align-items:center;',
      '  gap:6px;',
      '  padding:8px;',
      '  border:1px solid rgba(255,255,255,.58);',
      '  border-radius:16px;',
      '  background:rgba(255,255,255,.58);',
      '  box-shadow:0 16px 40px rgba(27,39,64,.18),inset 0 1px 0 rgba(255,255,255,.72);',
      '  backdrop-filter:saturate(1.25) blur(12px);',
      '  -webkit-backdrop-filter:saturate(1.25) blur(12px);',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher__label{',
      '  padding:0 6px;',
      '  color:var(--hbqg-muted);',
      '  font-size:12px;',
      '  font-weight:750;',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher button{',
      '  min-height:30px;',
      '  padding:0 10px;',
      '  border:1px solid rgba(37,52,75,.12);',
      '  border-radius:11px;',
      '  background:rgba(255,255,255,.62);',
      '  color:var(--hbqg-text);',
      '  font:700 12px/1 var(--hbqg-font);',
      '  cursor:pointer;',
      '  transition:background-color .16s ease,border-color .16s ease,box-shadow .16s ease,transform .16s ease;',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher button:hover{transform:translateY(-1px);}',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher button.is-active{',
      '  background:var(--hbqg-primary);',
      '  border-color:var(--hbqg-primary);',
      '  color:#fff;',
      '  box-shadow:0 8px 18px rgba(36,87,214,.25);',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher--sidebar{',
      '  position:relative;',
      '  right:auto;',
      '  bottom:auto;',
      '  z-index:auto;',
      '  display:block;',
      '  margin:4px 0 8px;',
      '  padding:0 8px 8px;',
      '  border:0;',
      '  border-radius:0;',
      '  background:transparent;',
      '  box-shadow:none;',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher--sidebar>a{',
      '  display:flex!important;',
      '  align-items:center;',
      '  min-height:42px;',
      '  margin:3px 0 8px;',
      '  padding:0 12px!important;',
      '  border-radius:10px;',
      '  background:rgba(36,87,214,.08)!important;',
      '  color:var(--hbqg-primary-strong)!important;',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher--sidebar .hbqg-style-switcher__panel{',
      '  display:grid;',
      '  grid-template-columns:1fr;',
      '  gap:6px;',
      '  padding:0 2px;',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher--sidebar.is-collapsed{',
      '  padding-bottom:0;',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher--sidebar.is-collapsed .hbqg-style-switcher__panel{',
      '  display:none;',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher--sidebar.is-collapsed>a{',
      '  margin-bottom:3px;',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher--sidebar.is-collapsed>a .arrow{',
      '  transform:rotate(-90deg);',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-style-switcher--sidebar button{',
      '  width:100%;',
      '  text-align:left;',
      '  justify-content:flex-start;',
      '}',
      '',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch body{',
      '  background-color:#fbf7e9;',
      '  background-image:',
      '    linear-gradient(rgba(87,95,115,.08) 1px,transparent 1px),',
      '    linear-gradient(90deg,rgba(87,95,115,.07) 1px,transparent 1px),',
      '    linear-gradient(135deg,rgba(173,226,211,.35),rgba(255,205,216,.28) 38%,rgba(213,202,245,.25) 70%,rgba(255,239,164,.30));',
      '  background-size:28px 28px,28px 28px,100% 100%;',
      '  color:#253143;',
      '  font-family:"Segoe Print","Comic Sans MS","Kaiti SC","KaiTi",var(--hbqg-font);',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch #navbar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .navbar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .navbar-container{',
      '  background:#fff8df!important;',
      '  border:2px solid rgba(58,66,86,.55)!important;',
      '  border-radius:0 0 18px 18px;',
      '  box-shadow:4px 5px 0 rgba(58,66,86,.16)!important;',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch #sidebar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .sidebar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .sidebar-shortcuts{',
      '  background:#fff4cf!important;',
      '  border-right:2px dashed rgba(58,66,86,.42)!important;',
      '  box-shadow:5px 0 0 rgba(58,66,86,.08)!important;',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .nav-list>li>a{',
      '  margin:5px 8px;',
      '  border:2px solid rgba(58,66,86,.42);',
      '  border-radius:12px 18px 10px 16px;',
      '  background:#d8f4df!important;',
      '  box-shadow:2px 3px 0 rgba(58,66,86,.14);',
      '  color:#263246!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .nav-list>li:nth-child(4n+2)>a{background:#ffd8e3!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .nav-list>li:nth-child(4n+3)>a{background:#ded8ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .nav-list>li:nth-child(4n+4)>a{background:#fff1a8!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .nav-list>li.active>a,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .nav-list>li>a:hover{',
      '  background:#9ff0d1!important;',
      '  color:#14233a!important;',
      '  transform:rotate(-.35deg);',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .page-content{',
      '  border:2px solid rgba(58,66,86,.52);',
      '  border-radius:18px 22px 16px 24px;',
      '  background:',
      '    linear-gradient(rgba(87,95,115,.06) 1px,transparent 1px),',
      '    linear-gradient(90deg,rgba(87,95,115,.05) 1px,transparent 1px),',
      '    #fffdf1!important;',
      '  background-size:26px 26px,26px 26px,100% 100%;',
      '  box-shadow:7px 8px 0 rgba(58,66,86,.14)!important;',
      '  animation:hbqg-page-turn .36s ease both;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .breadcrumbs{',
      '  background:#fff8df!important;',
      '  border:2px dashed rgba(58,66,86,.38)!important;',
      '  box-shadow:3px 4px 0 rgba(58,66,86,.10);',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .page-header{border-bottom:2px dashed rgba(58,66,86,.28)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .page-header h1:before{content:"✎ ";color:#ef7b93;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .widget-box,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .panel,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .box,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .profile-user-info,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .tab-content,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .el-card{',
      '  border:2px solid rgba(58,66,86,.42)!important;',
      '  border-radius:16px 20px 14px 18px!important;',
      '  background:#fffaf0!important;',
      '  box-shadow:4px 5px 0 rgba(58,66,86,.12)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .widget-header,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .panel-heading,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .el-card__header{',
      '  background:#e0f6e9!important;',
      '  border-bottom:2px dashed rgba(58,66,86,.32)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch table,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .table{',
      '  border-collapse:separate!important;',
      '  border-spacing:0 6px;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .table>thead>tr>th,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch table>thead>tr>th{',
      '  background:#ded8ff!important;',
      '  border:2px solid rgba(58,66,86,.38)!important;',
      '  color:#253143!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .table>tbody>tr>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch table>tbody>tr>td{',
      '  background:#fffdf6!important;',
      '  border-top:1px dashed rgba(58,66,86,.20)!important;',
      '  border-bottom:1px dashed rgba(58,66,86,.20)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .table>tbody>tr>td:first-child,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch table>tbody>tr>td:first-child{',
      '  position:relative;',
      '  padding-left:30px!important;',
      '  border-left:2px solid rgba(58,66,86,.30)!important;',
      '  border-radius:12px 0 0 12px;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .table>tbody>tr>td:first-child:before,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch table>tbody>tr>td:first-child:before{',
      '  content:"";',
      '  position:absolute;',
      '  left:10px;',
      '  top:50%;',
      '  width:11px;',
      '  height:11px;',
      '  margin-top:-6px;',
      '  border:2px solid #4b5870;',
      '  border-radius:50% 45% 52% 48%;',
      '  background:#fff8df;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .table>tbody>tr>td:last-child,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch table>tbody>tr>td:last-child{',
      '  border-right:2px solid rgba(58,66,86,.30)!important;',
      '  border-radius:0 12px 12px 0;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .btn,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .el-button{',
      '  border:2px solid rgba(58,66,86,.48)!important;',
      '  border-radius:12px 16px 10px 14px!important;',
      '  background:#d8f4df!important;',
      '  color:#223047!important;',
      '  box-shadow:3px 4px 0 rgba(58,66,86,.14)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .btn-primary,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .btn-info,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .el-button--primary{background:#a7d8ff!important;color:#16253d!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .btn-success,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .el-button--success{background:#aef0ce!important;color:#173226!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .btn-warning{background:#fff1a8!important;color:#3c2d10!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .btn-danger{background:#ffc6d2!important;color:#481a25!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch input[type="text"],',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch input[type="password"],',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch input[type="number"],',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch select,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch textarea,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .form-control,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .el-input__inner,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .el-textarea__inner{',
      '  background:#fffdf6!important;',
      '  border:2px solid rgba(58,66,86,.36)!important;',
      '  border-radius:12px!important;',
      '  box-shadow:2px 3px 0 rgba(58,66,86,.08)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .label:before,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .badge:before{content:"★ ";color:#f59e0b;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .label-danger:before,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .badge-danger:before{content:"⚑ ";color:#ef476f;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-pro-brand-mark{',
      '  background:#fff1a8;',
      '  border:2px solid rgba(58,66,86,.42);',
      '  box-shadow:2px 3px 0 rgba(58,66,86,.12);',
      '  color:#253143;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-style-switcher{',
      '  background:#fff8df;',
      '  border:2px solid rgba(58,66,86,.48);',
      '  border-radius:16px 20px 14px 18px;',
      '  box-shadow:4px 5px 0 rgba(58,66,86,.14);',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-style-switcher button{',
      '  border:2px solid rgba(58,66,86,.42);',
      '  background:#f7e0ff;',
      '  box-shadow:2px 3px 0 rgba(58,66,86,.10);',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-style-switcher button.is-active{',
      '  background:#aef0ce;',
      '  color:#172a22;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-drawn{animation:hbqg-sketch-draw .28s ease both;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch tr.hbqg-sketch-complete td{position:relative;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch tr.hbqg-sketch-complete td:after{',
      '  content:"";',
      '  position:absolute;',
      '  left:8px;',
      '  right:8px;',
      '  top:50%;',
      '  height:2px;',
      '  background:#4b5870;',
      '  transform-origin:left center;',
      '  animation:hbqg-pencil-line .55s ease both;',
      '}',
      '@keyframes hbqg-sketch-draw{from{opacity:0;transform:translateY(5px) rotate(-.25deg)}to{opacity:1;transform:none}}',
      '@keyframes hbqg-pencil-line{from{transform:scaleX(0) rotate(-.6deg)}to{transform:scaleX(1) rotate(-.6deg)}}',
      '@keyframes hbqg-page-turn{from{opacity:.92;transform:perspective(1200px) rotateX(2deg) translateY(6px)}to{opacity:1;transform:none}}',
      '',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled{',
      '  color-scheme:dark;',
      '  --hbqg-oled-bg:#000;',
      '  --hbqg-oled-surface:#050609;',
      '  --hbqg-oled-surface-2:#0b0d12;',
      '  --hbqg-oled-surface-3:#11141b;',
      '  --hbqg-oled-text:#d7dce5;',
      '  --hbqg-oled-muted:#858d9d;',
      '  --hbqg-oled-border:rgba(151,161,181,.18);',
      '  --hbqg-oled-blue:#6f9cff;',
      '  --hbqg-oled-cyan:#55c7d3;',
      '  --hbqg-oled-green:#68c59b;',
      '  --hbqg-oled-amber:#d8aa5b;',
      '  --hbqg-oled-red:#d97783;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled body{',
      '  background:#000!important;',
      '  color:var(--hbqg-oled-text);',
      '  font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",Arial,sans-serif;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled a{color:var(--hbqg-oled-blue);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled a:hover{color:#90b4ff;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled #navbar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .navbar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .navbar-container{',
      '  background:#050609!important;',
      '  color:var(--hbqg-oled-text)!important;',
      '  border:1px solid var(--hbqg-oled-border)!important;',
      '  box-shadow:0 1px 0 rgba(255,255,255,.04),0 18px 44px rgba(0,0,0,.58)!important;',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .navbar .navbar-brand,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .navbar a{color:var(--hbqg-oled-text)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled #sidebar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .sidebar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .sidebar-shortcuts{',
      '  background:#030407!important;',
      '  border-color:var(--hbqg-oled-border)!important;',
      '  box-shadow:inset -1px 0 0 rgba(255,255,255,.035),10px 0 28px rgba(0,0,0,.48)!important;',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-list>li>a{',
      '  color:#aeb6c6!important;',
      '  background:transparent!important;',
      '  border:1px solid transparent;',
      '  border-radius:10px;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-list>li>a:hover,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-list>li.open>a,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-list>li.active>a{',
      '  background:#0b1018!important;',
      '  color:var(--hbqg-oled-blue)!important;',
      '  border-color:rgba(111,156,255,.18);',
      '  box-shadow:inset 0 1px 0 rgba(255,255,255,.035),0 8px 18px rgba(0,0,0,.40)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .submenu>li>a{color:#8f98aa!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .submenu>li>a:hover{background:#0b1018!important;color:var(--hbqg-oled-cyan)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .submenu,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-list>li>.submenu,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-list>li .submenu{',
      '  background:#020306!important;',
      '  border-color:rgba(151,161,181,.12)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .submenu>li,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-list>li .submenu>li{',
      '  background:transparent!important;',
      '  border-color:transparent!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .submenu>li>a,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-list>li .submenu>li>a{',
      '  margin:4px 10px 4px 18px;',
      '  border:1px solid rgba(151,161,181,.10)!important;',
      '  border-radius:8px;',
      '  background:#07090d!important;',
      '  color:#8f98aa!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .submenu>li>a:hover,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .submenu>li.active>a,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-list>li .submenu>li>a:hover,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-list>li .submenu>li.active>a{',
      '  background:#101827!important;',
      '  border-color:rgba(111,156,255,.20)!important;',
      '  color:#b7c9ff!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .submenu>li>a:before,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-list>li .submenu>li>a:before{border-color:#566074!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .submenu>li.active>a:after,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-list>li .submenu>li.active>a:after{border-right-color:var(--hbqg-oled-blue)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .sidebar-collapse,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled #sidebar-collapse{',
      '  background:#030407!important;',
      '  border-color:rgba(151,161,181,.16)!important;',
      '  box-shadow:inset 0 1px 0 rgba(255,255,255,.035)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .sidebar-collapse:before{border-color:rgba(151,161,181,.16)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .sidebar-collapse>[class*="ace-icon"],',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled #sidebar-collapse>[class*="ace-icon"]{',
      '  background:#0b1018!important;',
      '  border-color:rgba(151,161,181,.22)!important;',
      '  color:#aeb6c6!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .main-container,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .main-content{background:#000!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .page-content{',
      '  background:#050609!important;',
      '  border:1px solid var(--hbqg-oled-border);',
      '  border-radius:14px;',
      '  box-shadow:0 24px 54px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.035)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .breadcrumbs{',
      '  background:#050609!important;',
      '  border:1px solid var(--hbqg-oled-border)!important;',
      '  box-shadow:0 10px 28px rgba(0,0,0,.44);',
      '  color:var(--hbqg-oled-muted);',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .page-header{border-bottom:1px solid var(--hbqg-oled-border)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .page-header h1{color:var(--hbqg-oled-text)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .page-header h1 small{color:var(--hbqg-oled-muted)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .widget-box,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .panel,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .box,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .profile-user-info,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .tab-content,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-card,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .modal-content,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-dialog,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-message-box{',
      '  background:var(--hbqg-oled-surface-2)!important;',
      '  border:1px solid var(--hbqg-oled-border)!important;',
      '  color:var(--hbqg-oled-text)!important;',
      '  box-shadow:0 18px 42px rgba(0,0,0,.54),inset 0 1px 0 rgba(255,255,255,.035)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .widget-header,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .panel-heading,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-card__header,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-dialog__header{',
      '  background:#0f131b!important;',
      '  border-color:var(--hbqg-oled-border)!important;',
      '  color:var(--hbqg-oled-text)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .widget-title,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .panel-title{color:var(--hbqg-oled-text)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled table,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .table{color:var(--hbqg-oled-text)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .table>thead>tr>th,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled table>thead>tr>th,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-table th{',
      '  background:#10141d!important;',
      '  color:#b8c0d0!important;',
      '  border-color:var(--hbqg-oled-border)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .table>tbody>tr>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled table>tbody>tr>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-table td{',
      '  background:#07090d!important;',
      '  color:#ccd2dd!important;',
      '  border-color:rgba(151,161,181,.12)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .table-striped>tbody>tr:nth-of-type(odd)>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled table>tbody>tr:nth-child(odd)>td{background:#0a0d13!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .table-hover>tbody>tr:hover>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled table>tbody>tr:hover>td{background:#101827!important;color:#dbe2ec!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .btn,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-button{',
      '  background:#111722!important;',
      '  border-color:var(--hbqg-oled-border)!important;',
      '  color:#d0d6e1!important;',
      '  box-shadow:0 8px 18px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.035)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .btn:hover,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-button:hover{background:#151d2b!important;color:#e0e6ef!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .btn-primary,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .btn-info,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-button--primary{background:#17315f!important;border-color:#254f95!important;color:#c9d9ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .btn-success,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-button--success{background:#123629!important;border-color:#1e5c46!important;color:#b8e7d1!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .btn-warning{background:#3a2a12!important;border-color:#6b4b1e!important;color:#f0d5a2!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .btn-danger{background:#3d171f!important;border-color:#75303c!important;color:#f1bac2!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled input[type="text"],',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled input[type="password"],',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled input[type="number"],',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled select,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled textarea,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .form-control,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-input__inner,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-textarea__inner{',
      '  background:#07090d!important;',
      '  border-color:var(--hbqg-oled-border)!important;',
      '  color:#d3d9e4!important;',
      '  box-shadow:inset 0 1px 0 rgba(255,255,255,.03),0 6px 16px rgba(0,0,0,.32)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled input:focus,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled select:focus,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled textarea:focus,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .form-control:focus,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-input__inner:focus{',
      '  border-color:rgba(111,156,255,.56)!important;',
      '  box-shadow:0 0 0 3px rgba(111,156,255,.14)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .label,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .badge{background:#111722!important;color:#b9c2d0!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .label-info,html.' + ROOT_CLASS + '.hbqg-theme-oled .badge-info{background:#11243b!important;color:#9cc8ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .label-success,html.' + ROOT_CLASS + '.hbqg-theme-oled .badge-success{background:#112c22!important;color:#a6dfc6!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .label-warning,html.' + ROOT_CLASS + '.hbqg-theme-oled .badge-warning{background:#342511!important;color:#dfc087!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .label-danger,html.' + ROOT_CLASS + '.hbqg-theme-oled .badge-danger{background:#35161d!important;color:#e5a3ae!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .alert{background:#0f131b!important;color:#c8d0dc!important;border-color:var(--hbqg-oled-border)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-tabs{border-color:var(--hbqg-oled-border)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-tabs>li>a{background:#080b10!important;color:#8e98aa!important;border-color:var(--hbqg-oled-border)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-tabs>li.active>a,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .nav-tabs>li>a:hover{background:#111722!important;color:var(--hbqg-oled-blue)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-pro-brand-mark{',
      '  background:#0b1018;',
      '  border-color:rgba(111,156,255,.22);',
      '  color:#a9c3ff;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-pro-brand-mark:before{background:var(--hbqg-oled-cyan);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-style-switcher{',
      '  background:#050609;',
      '  border-color:var(--hbqg-oled-border);',
      '  box-shadow:0 18px 42px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.04);',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-style-switcher__label{color:var(--hbqg-oled-muted);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-style-switcher button{',
      '  background:#0b1018;',
      '  border-color:var(--hbqg-oled-border);',
      '  color:#b6bfcd;',
      '}',
       'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-style-switcher button.is-active{',
       '  background:#17315f;',
       '  border-color:#254f95;',
       '  color:#c9d9ff;',
       '  box-shadow:0 8px 20px rgba(0,0,0,.44);',
       '}',
       'html.' + ROOT_CLASS + '.hbqg-theme-oled table.gpa-st-table tr.gpa-st-item.selected>td,',
       'html.' + ROOT_CLASS + '.hbqg-theme-oled table.gpa-st-table tr.gpa-st-item:active>td{',
       '  background:linear-gradient(90deg,rgba(111,156,255,.24),rgba(85,199,211,.11))!important;',
       '  color:#e3ecff!important;',
       '  border-color:rgba(111,156,255,.32)!important;',
       '  box-shadow:inset 0 1px 0 rgba(255,255,255,.05),inset 0 -1px 0 rgba(255,255,255,.04)!important;',
       '}',
       'html.' + ROOT_CLASS + '.hbqg-theme-oled table.gpa-st-table tr.gpa-st-item.selected>td:first-child{',
       '  box-shadow:inset 4px 0 0 #6f9cff,inset 0 1px 0 rgba(255,255,255,.05),inset 0 -1px 0 rgba(255,255,255,.04)!important;',
       '}',
       'html.' + ROOT_CLASS + '.hbqg-theme-oled table.gpa-st-table tr.gpa-st-item.selected>td.greater-than-avg{',
       '  background:linear-gradient(90deg,rgba(104,197,155,.26),rgba(111,156,255,.12))!important;',
       '  color:#b8f0d6!important;',
       '}',
       'html.' + ROOT_CLASS + '.hbqg-theme-oled table.gpa-st-table tr.gpa-st-item.selected>td.less-than-avg{',
       '  background:linear-gradient(90deg,rgba(217,119,131,.26),rgba(111,156,255,.12))!important;',
       '  color:#ffc5cc!important;',
       '}',
       'html.' + ROOT_CLASS + '.hbqg-theme-oled .gpa-st-select-all-btn,',
       'html.' + ROOT_CLASS + '.hbqg-theme-oled .gpa-tt-select-all-btn,',
       'html.' + ROOT_CLASS + '.hbqg-theme-oled .gpa-st-cancel-btn,',
       'html.' + ROOT_CLASS + '.hbqg-theme-oled .gpa-tt-cancel-btn{',
       '  background:#17315f!important;',
       '  border-color:#315fb0!important;',
       '  color:#e0ebff!important;',
       '}',
       '',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti body{',
      '  background:#fff!important;',
      '  background-image:repeating-linear-gradient(135deg,rgba(0,0,0,.08) 0 2px,transparent 2px 16px);',
      '  color:#000;',
      '  font-family:Impact,"Arial Black","Comic Sans MS",monospace,sans-serif;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti a{color:#0000ff;text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:2px;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti #navbar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .navbar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .navbar-container{',
      '  background:#ffeb3b!important;',
      '  border:3px solid #000!important;',
      '  border-radius:0!important;',
      '  box-shadow:4px 4px 0 #ff0000!important;',
      '  transform:rotate(-.4deg);',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .navbar .navbar-brand,',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .navbar a{color:#000!important;text-transform:uppercase;font-weight:900;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti #sidebar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .sidebar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .sidebar-shortcuts{',
      '  background:#000!important;',
      '  border-right:7px solid #00ff00!important;',
      '  box-shadow:6px 0 0 #0000ff!important;',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .nav-list>li>a{',
      '  margin:7px 4px;',
      '  min-height:44px;',
      '  border:3px solid #000!important;',
      '  border-radius:0!important;',
      '  background:#fff!important;',
      '  color:#000!important;',
      '  font-weight:900;',
      '  text-transform:uppercase;',
      '  box-shadow:4px 4px 0 #ff0000!important;',
      '  transform:rotate(-.6deg);',
      '  transition:transform .14s steps(2,end),background-color .14s steps(2,end),box-shadow .14s steps(2,end);',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .nav-list>li:nth-child(3n+2)>a{background:#ffeb3b!important;transform:rotate(.6deg);box-shadow:4px 4px 0 #0000ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .nav-list>li:nth-child(3n+3)>a{background:#00ff00!important;transform:rotate(-.4deg);box-shadow:4px 4px 0 #ff00ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .nav-list>li>a:hover,',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .nav-list>li.active>a{',
      '  background:#ff0000!important;',
      '  color:#fff!important;',
      '  transform:rotate(1deg) scale(1.04);',
      '  box-shadow:4px 4px 0 #00ff00!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .submenu,',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .nav-list>li .submenu{background:#ffeb3b!important;border:3px solid #000!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .submenu>li>a,',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .nav-list>li .submenu>li>a{',
      '  margin:5px;',
      '  border:3px solid #000!important;',
      '  border-radius:0!important;',
      '  background:#fff!important;',
      '  color:#000!important;',
      '  font-family:"Courier New",monospace;',
      '  font-weight:900;',
      '  box-shadow:3px 3px 0 #0000ff!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .submenu>li>a:hover,',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .submenu>li.active>a{background:#0000ff!important;color:#fff!important;transform:translateX(8px) rotate(-.6deg);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .page-content{',
      '  background:#fff!important;',
      '  border:3px solid #000!important;',
      '  border-radius:0!important;',
      '  box-shadow:3px 3px 0 #ff0000!important;',
      '  transform:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .breadcrumbs{',
      '  background:#00ff00!important;',
      '  border:3px solid #000!important;',
      '  border-radius:0!important;',
      '  box-shadow:3px 3px 0 #0000ff!important;',
      '  font-family:"Courier New",monospace;',
      '  font-weight:900;',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .page-header{border-bottom:7px solid #000!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .page-header h1{color:#000!important;font-family:Impact,"Arial Black",sans-serif;font-size:28px;font-weight:900;text-transform:uppercase;transform:rotate(-.4deg);text-shadow:4px 4px 0 #ffeb3b;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .page-header h1:before{content:"NO RULES";display:inline-block;margin-right:12px;padding:4px 8px;background:#ff0000;color:#fff;border:3px solid #000;box-shadow:4px 4px 0 #00ff00;font-size:13px;transform:rotate(2deg);vertical-align:middle;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .widget-box,html.' + ROOT_CLASS + '.hbqg-theme-anti .panel,html.' + ROOT_CLASS + '.hbqg-theme-anti .box,html.' + ROOT_CLASS + '.hbqg-theme-anti .profile-user-info,html.' + ROOT_CLASS + '.hbqg-theme-anti .tab-content,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-card,html.' + ROOT_CLASS + '.hbqg-theme-anti .modal-content,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-dialog,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-message-box{background:#fff!important;border:3px solid #000!important;border-radius:0!important;color:#000!important;box-shadow:4px 4px 0 #0000ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .widget-box:nth-of-type(2n),html.' + ROOT_CLASS + '.hbqg-theme-anti .panel:nth-of-type(2n),html.' + ROOT_CLASS + '.hbqg-theme-anti .el-card:nth-of-type(2n){transform:rotate(-.6deg);box-shadow:4px 4px 0 #00ff00!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .widget-header,html.' + ROOT_CLASS + '.hbqg-theme-anti .panel-heading,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-card__header,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-dialog__header{background:#ffeb3b!important;border-bottom:7px solid #000!important;color:#000!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .widget-title,html.' + ROOT_CLASS + '.hbqg-theme-anti .panel-title{font-family:Impact,"Arial Black",sans-serif;color:#000!important;text-transform:uppercase;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .table>thead>tr>th,html.' + ROOT_CLASS + '.hbqg-theme-anti table>thead>tr>th,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-table th{background:#000!important;color:#ffeb3b!important;border:3px solid #000!important;font-family:Impact,"Arial Black",sans-serif;text-transform:uppercase;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .table>tbody>tr>td,html.' + ROOT_CLASS + '.hbqg-theme-anti table>tbody>tr>td,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-table td{background:#fff!important;color:#000!important;border:3px solid #000!important;font-family:"Courier New",monospace;font-weight:800;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .table-hover>tbody>tr:hover>td,html.' + ROOT_CLASS + '.hbqg-theme-anti table>tbody>tr:hover>td{background:#ffeb3b!important;color:#000!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .btn,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-button{border:3px solid #000!important;border-radius:0!important;background:#ffeb3b!important;color:#000!important;font-family:Impact,"Arial Black",sans-serif;font-weight:900;text-transform:uppercase;box-shadow:3px 3px 0 #000!important;transform:rotate(-.6deg);transition:transform .14s steps(2,end),background-color .14s steps(2,end),box-shadow .14s steps(2,end);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .btn:hover,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-button:hover{background:#00ff00!important;transform:rotate(1deg) scale(1.05);box-shadow:4px 4px 0 #ff0000!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .btn-primary,html.' + ROOT_CLASS + '.hbqg-theme-anti .btn-info,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-button--primary{background:#0000ff!important;color:#fff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .btn-success,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-button--success{background:#00ff00!important;color:#000!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .btn-warning{background:#ffeb3b!important;color:#000!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .btn-danger{background:#ff0000!important;color:#fff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti input[type="text"],html.' + ROOT_CLASS + '.hbqg-theme-anti input[type="password"],html.' + ROOT_CLASS + '.hbqg-theme-anti input[type="number"],html.' + ROOT_CLASS + '.hbqg-theme-anti select,html.' + ROOT_CLASS + '.hbqg-theme-anti textarea,html.' + ROOT_CLASS + '.hbqg-theme-anti .form-control,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-input__inner,html.' + ROOT_CLASS + '.hbqg-theme-anti .el-textarea__inner{background:#fff!important;border:3px solid #000!important;border-radius:0!important;color:#000!important;box-shadow:4px 4px 0 #00ff00!important;font-family:"Courier New",monospace;font-weight:800;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .label,html.' + ROOT_CLASS + '.hbqg-theme-anti .badge{background:#ff0000!important;color:#fff!important;border:3px solid #000;border-radius:0;box-shadow:3px 3px 0 #ffeb3b;font-family:Impact,"Arial Black",sans-serif;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-pro-brand-mark{background:#000;color:#00ff00;border:3px solid #ffeb3b;border-radius:0;box-shadow:4px 4px 0 #ff0000;font-family:Impact,"Arial Black",sans-serif;transform:rotate(1deg);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-pro-brand-mark:before{background:#ff0000;border-radius:0;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-style-switcher{background:#fff;border:3px solid #000;border-radius:0;box-shadow:4px 4px 0 #ff0000;backdrop-filter:none;-webkit-backdrop-filter:none;transform:rotate(-.4deg);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-style-switcher__label{font-family:Impact,"Arial Black",sans-serif;color:#000;text-transform:uppercase;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-style-switcher button{border:3px solid #000;border-radius:0;background:#ffeb3b;color:#000;font-family:Impact,"Arial Black",sans-serif;box-shadow:3px 3px 0 #000;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-style-switcher button.is-active{background:#ff0000;color:#fff;box-shadow:3px 3px 0 #00ff00;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .label,html.' + ROOT_CLASS + '.hbqg-theme-anti .badge{padding:.34em .72em!important;font-size:13px!important;line-height:1.2!important;} ',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .table>tbody>tr>td,html.' + ROOT_CLASS + '.hbqg-theme-anti table>tbody>tr>td{font-family:Arial,"Microsoft YaHei",sans-serif!important;font-weight:700!important;} ',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .page-content{transform:none!important;} ',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay body{',
      '  background:',
      '    linear-gradient(135deg,#fff0f6,#edf8ff 38%,#f2f0ff 72%,#fff7d6),',
      '    #f8f0ff!important;',
      '  color:#384052;',
      '  font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",Arial,sans-serif;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay #navbar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .navbar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .navbar-container{',
      '  background:#fff4fb!important;',
      '  border:0!important;',
      '  border-radius:0 0 26px 26px;',
      '  box-shadow:10px 14px 30px rgba(129,105,159,.16),inset 8px 8px 18px rgba(255,255,255,.72),inset -8px -8px 18px rgba(224,198,238,.36)!important;',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .navbar .navbar-brand,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .navbar a{color:#475069!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay #sidebar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .sidebar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .sidebar-shortcuts{',
      '  background:#f8e8ff!important;',
      '  border:0!important;',
      '  box-shadow:12px 0 28px rgba(129,105,159,.14),inset -8px 0 18px rgba(218,197,236,.32)!important;',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .nav-list>li>a{',
      '  margin:6px 9px;',
      '  border:0!important;',
      '  border-radius:20px;',
      '  background:#ffe0ec!important;',
      '  color:#505972!important;',
      '  box-shadow:7px 8px 16px rgba(129,105,159,.16),inset 5px 5px 11px rgba(255,255,255,.62),inset -5px -5px 11px rgba(218,166,190,.22)!important;',
      '  transition:transform .18s ease,box-shadow .18s ease,background-color .18s ease;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .nav-list>li:nth-child(4n+2)>a{background:#dff7ee!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .nav-list>li:nth-child(4n+3)>a{background:#e6e1ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .nav-list>li:nth-child(4n+4)>a{background:#fff1bd!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .nav-list>li>a:hover,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .nav-list>li.active>a{',
      '  transform:scale(.985) translateY(1px);',
      '  background:#c9f3ff!important;',
      '  color:#2f405d!important;',
      '  box-shadow:4px 5px 10px rgba(129,105,159,.13),inset 7px 7px 14px rgba(255,255,255,.58),inset -7px -7px 14px rgba(139,190,205,.22)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .submenu>li>a{border-radius:16px;color:#687189!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .submenu>li>a:hover{background:#fff1bd!important;color:#475069!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .page-content{',
      '  background:#fff8fd!important;',
      '  border:0!important;',
      '  border-radius:32px;',
      '  box-shadow:18px 22px 44px rgba(129,105,159,.16),inset 10px 10px 22px rgba(255,255,255,.80),inset -10px -10px 22px rgba(224,198,238,.34)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .breadcrumbs{',
      '  background:#fff7d6!important;',
      '  border:0!important;',
      '  border-radius:0 0 24px 24px;',
      '  box-shadow:8px 10px 22px rgba(129,105,159,.12),inset 6px 6px 12px rgba(255,255,255,.66),inset -6px -6px 12px rgba(226,198,112,.20);',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .page-header{border-bottom:0!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .page-header h1{color:#384052!important;font-weight:800;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .page-header h1:before{content:"AI ";display:inline-flex;margin-right:8px;padding:3px 9px;border-radius:999px;background:#dff7ee;color:#3e7664;font-size:13px;vertical-align:middle;box-shadow:inset 3px 3px 7px rgba(255,255,255,.62),inset -3px -3px 7px rgba(124,186,164,.18);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .widget-box,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .panel,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .box,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .profile-user-info,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .tab-content,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-card,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .modal-content,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-dialog,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-message-box{',
      '  background:#fff4fb!important;',
      '  border:0!important;',
      '  border-radius:24px!important;',
      '  color:#424b62!important;',
      '  box-shadow:12px 16px 30px rgba(129,105,159,.14),inset 7px 7px 15px rgba(255,255,255,.74),inset -7px -7px 15px rgba(224,198,238,.28)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .widget-header,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .panel-heading,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-card__header,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-dialog__header{',
      '  background:#e6e1ff!important;',
      '  border:0!important;',
      '  border-radius:24px 24px 14px 14px!important;',
      '  color:#424b62!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .widget-title,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .panel-title{color:#424b62!important;font-weight:800;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .table>thead>tr>th,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay table>thead>tr>th,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-table th{',
      '  background:#dff7ee!important;',
      '  border:0!important;',
      '  color:#3f5068!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .table>tbody>tr>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay table>tbody>tr>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-table td{',
      '  background:#fffafd!important;',
      '  border-color:rgba(129,105,159,.10)!important;',
      '  color:#475069!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .table-hover>tbody>tr:hover>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay table>tbody>tr:hover>td{background:#f0fbff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .btn,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-button{',
      '  border:0!important;',
      '  border-radius:18px!important;',
      '  background:#ffe0ec!important;',
      '  color:#475069!important;',
      '  box-shadow:7px 8px 16px rgba(129,105,159,.16),inset 5px 5px 11px rgba(255,255,255,.66),inset -5px -5px 11px rgba(218,166,190,.22)!important;',
      '  transition:transform .16s ease,box-shadow .16s ease,background-color .16s ease;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .btn:hover,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-button:hover{transform:scale(.985) translateY(1px);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .btn:active,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-button:active{transform:scale(.955) translateY(2px);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .btn-primary,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .btn-info,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-button--primary{background:#c9f3ff!important;color:#2f405d!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .btn-success,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-button--success{background:#dff7ee!important;color:#315f50!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .btn-warning{background:#fff1bd!important;color:#665024!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .btn-danger{background:#ffcbd9!important;color:#744056!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay input[type="text"],',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay input[type="password"],',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay input[type="number"],',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay select,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay textarea,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .form-control,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-input__inner,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .el-textarea__inner{',
      '  background:#fffafd!important;',
      '  border:0!important;',
      '  border-radius:18px!important;',
      '  color:#475069!important;',
      '  box-shadow:inset 5px 5px 12px rgba(129,105,159,.13),inset -5px -5px 12px rgba(255,255,255,.78)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .label,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .badge{border-radius:999px;background:#e6e1ff!important;color:#596086!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .label-info,html.' + ROOT_CLASS + '.hbqg-theme-clay .badge-info{background:#c9f3ff!important;color:#2f5d72!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .label-success,html.' + ROOT_CLASS + '.hbqg-theme-clay .badge-success{background:#dff7ee!important;color:#315f50!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .label-warning,html.' + ROOT_CLASS + '.hbqg-theme-clay .badge-warning{background:#fff1bd!important;color:#665024!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .label-danger,html.' + ROOT_CLASS + '.hbqg-theme-clay .badge-danger{background:#ffcbd9!important;color:#744056!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .hbqg-pro-brand-mark{',
      '  background:#c9f3ff;',
      '  border:0;',
      '  border-radius:999px;',
      '  color:#2f405d;',
      '  box-shadow:6px 7px 14px rgba(129,105,159,.14),inset 4px 4px 9px rgba(255,255,255,.66),inset -4px -4px 9px rgba(92,177,205,.20);',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .hbqg-pro-brand-mark:before{background:#ff9eb7;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .hbqg-style-switcher{',
      '  background:#fff4fb;',
      '  border:0;',
      '  border-radius:24px;',
      '  box-shadow:12px 14px 28px rgba(129,105,159,.18),inset 7px 7px 15px rgba(255,255,255,.74),inset -7px -7px 15px rgba(224,198,238,.28);',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .hbqg-style-switcher button{',
      '  border:0;',
      '  background:#e6e1ff;',
      '  color:#4a5269;',
      '  box-shadow:5px 6px 12px rgba(129,105,159,.14),inset 4px 4px 9px rgba(255,255,255,.66),inset -4px -4px 9px rgba(174,157,228,.20);',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .hbqg-style-switcher button.is-active{',
      '  background:#dff7ee;',
      '  color:#315f50;',
      '}',
      '',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink body{',
      '  background:',
      '    linear-gradient(rgba(26,26,26,.028) 1px,transparent 1px),',
      '    linear-gradient(90deg,rgba(26,26,26,.022) 1px,transparent 1px),',
      '    radial-gradient(circle at 82% 18%,rgba(46,139,87,.12),transparent 28%),',
      '    linear-gradient(180deg,#f8f5f0,#faf0e6 56%,#fffff0)!important;',
      '  background-size:34px 34px,34px 34px,100% 100%,100% 100%;',
      '  color:#333;',
      '  font-family:\"ZCOOL XiaoWei\",\"Noto Serif SC\",\"Songti SC\",serif;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink a{color:#2e8b57;text-decoration:none;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink #navbar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .navbar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .navbar-container{',
      '  background:rgba(248,245,240,.90)!important;',
      '  border:0!important;',
      '  border-bottom:1px solid rgba(51,51,51,.18)!important;',
      '  box-shadow:0 10px 28px rgba(51,51,51,.08)!important;',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .navbar .navbar-brand,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .navbar a{color:#1a1a1a!important;font-family:\"Ma Shan Zheng\",\"Noto Serif SC\",serif;font-weight:400;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink #sidebar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .sidebar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .sidebar-shortcuts{',
      '  background:rgba(255,255,240,.86)!important;',
      '  border-right:1px solid rgba(51,51,51,.16)!important;',
      '  box-shadow:8px 0 22px rgba(51,51,51,.07)!important;',
      '  backdrop-filter:none;',
      '  -webkit-backdrop-filter:none;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .nav-list>li>a{',
      '  margin:5px 10px;',
      '  border-radius:0;',
      '  background:transparent!important;',
      '  color:#333!important;',
      '  font-family:\"Ma Shan Zheng\",\"Noto Serif SC\",serif;',
      '  font-size:18px;',
      '}', 
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .nav-list>li>a:hover,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .nav-list>li.active>a{',
      '  background:rgba(46,139,87,.10)!important;',
      '  color:#1a1a1a!important;',
      '  box-shadow:inset 4px 0 0 #c41e3a!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .submenu,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .nav-list>li .submenu{background:rgba(250,240,230,.82)!important;border-left:1px solid rgba(51,51,51,.12)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .submenu>li>a,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .nav-list>li .submenu>li>a{',
      '  margin:4px 12px 4px 24px;',
      '  border-radius:0;',
      '  background:transparent!important;',
      '  color:#666!important;',
      '  font-family:\"ZCOOL XiaoWei\",\"Noto Serif SC\",serif;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .submenu>li>a:hover,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .submenu>li.active>a{background:rgba(196,30,58,.08)!important;color:#1a1a1a!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .page-content{',
      '  background:rgba(255,255,240,.88)!important;',
      '  border:1px solid rgba(51,51,51,.13)!important;',
      '  border-radius:2px 18px 2px 18px;',
      '  box-shadow:0 22px 48px rgba(51,51,51,.10),inset 0 0 0 1px rgba(255,255,255,.42)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .breadcrumbs{background:rgba(248,245,240,.80)!important;border:0!important;border-bottom:1px solid rgba(51,51,51,.14)!important;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .page-header{border-bottom:1px solid rgba(51,51,51,.16)!important;margin-bottom:28px;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .page-header h1{',
      '  color:#1a1a1a!important;',
      '  font-family:\"Liu Jian Mao Cao\",\"Ma Shan Zheng\",\"Noto Serif SC\",serif;',
      '  font-size:42px;',
      '  font-weight:400;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .page-header h1:after{content:\"墨\";display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;margin-left:14px;background:#c41e3a;color:#fff;font-family:\"ZCOOL KuaiLe\",cursive;font-size:18px;vertical-align:middle;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .widget-box,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .panel,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .box,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .profile-user-info,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .tab-content,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .el-card,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .modal-content,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .el-dialog,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .el-message-box{',
      '  background:rgba(248,245,240,.84)!important;',
      '  border:1px solid rgba(51,51,51,.16)!important;',
      '  border-radius:2px 14px 2px 14px!important;',
      '  color:#333!important;',
      '  box-shadow:0 12px 30px rgba(51,51,51,.08)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .widget-header,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .panel-heading,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .el-card__header{background:rgba(250,240,230,.70)!important;border-color:rgba(51,51,51,.14)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .widget-title,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .panel-title{font-family:\"Ma Shan Zheng\",\"Noto Serif SC\",serif;color:#1a1a1a!important;font-size:22px;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .table>thead>tr>th,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink table>thead>tr>th,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .el-table th{background:rgba(51,51,51,.88)!important;color:#f8f5f0!important;border-color:rgba(26,26,26,.22)!important;font-family:\"Noto Serif SC\",serif;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .table>tbody>tr>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink table>tbody>tr>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .el-table td{background:rgba(255,255,240,.72)!important;color:#333!important;border-color:rgba(51,51,51,.11)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .table-hover>tbody>tr:hover>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink table>tbody>tr:hover>td{background:rgba(46,139,87,.09)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .btn,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .el-button{background:#f8f5f0!important;border:1px solid rgba(51,51,51,.22)!important;border-radius:2px 12px 2px 12px!important;color:#333!important;font-family:\"ZCOOL XiaoWei\",\"Noto Serif SC\",serif;box-shadow:0 8px 18px rgba(51,51,51,.08)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .btn:hover,html.' + ROOT_CLASS + '.hbqg-theme-ink .el-button:hover{background:rgba(46,139,87,.12)!important;box-shadow:0 10px 22px rgba(46,139,87,.14)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .btn-primary,html.' + ROOT_CLASS + '.hbqg-theme-ink .btn-info,html.' + ROOT_CLASS + '.hbqg-theme-ink .el-button--primary{background:#2e8b57!important;border-color:#2e8b57!important;color:#fff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .btn-danger{background:#c41e3a!important;border-color:#c41e3a!important;color:#fff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink input[type=\"text\"],html.' + ROOT_CLASS + '.hbqg-theme-ink input[type=\"password\"],html.' + ROOT_CLASS + '.hbqg-theme-ink input[type=\"number\"],html.' + ROOT_CLASS + '.hbqg-theme-ink select,html.' + ROOT_CLASS + '.hbqg-theme-ink textarea,html.' + ROOT_CLASS + '.hbqg-theme-ink .form-control,html.' + ROOT_CLASS + '.hbqg-theme-ink .el-input__inner,html.' + ROOT_CLASS + '.hbqg-theme-ink .el-textarea__inner{background:rgba(255,255,240,.86)!important;border:1px solid rgba(51,51,51,.20)!important;border-radius:2px 10px 2px 10px!important;color:#333!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.52)!important;font-family:\"ZCOOL XiaoWei\",\"Noto Serif SC\",serif;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .label,html.' + ROOT_CLASS + '.hbqg-theme-ink .badge{background:#c41e3a!important;color:#fff!important;border-radius:2px;font-family:\"ZCOOL KuaiLe\",cursive;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .hbqg-pro-brand-mark{background:#c41e3a;color:#fff;border:0;border-radius:2px;font-family:\"ZCOOL KuaiLe\",cursive;box-shadow:0 8px 18px rgba(196,30,58,.18);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .hbqg-style-switcher--sidebar>a{background:rgba(196,30,58,.10)!important;color:#1a1a1a!important;font-family:\"Ma Shan Zheng\",\"Noto Serif SC\",serif;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .hbqg-style-switcher button{background:rgba(255,255,240,.82);border:1px solid rgba(51,51,51,.18);color:#333;font-family:\"ZCOOL XiaoWei\",\"Noto Serif SC\",serif;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .hbqg-style-switcher button.is-active{background:#c41e3a;border-color:#c41e3a;color:#fff;}',
      '',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer body{',
      '  background:linear-gradient(135deg,#050816,#07111f 48%,#0d0720)!important;',
      '  color:#dce9ff;',
      '  font-family:Inter,-apple-system,BlinkMacSystemFont,\"Segoe UI\",\"PingFang SC\",\"Microsoft YaHei\",Arial,sans-serif;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer #navbar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .navbar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .navbar-container{',
      '  background:rgba(8,16,32,.78)!important;',
      '  border:1px solid rgba(87,197,255,.22)!important;',
      '  box-shadow:0 16px 46px rgba(0,0,0,.42),0 0 28px rgba(87,197,255,.10)!important;',
      '  backdrop-filter:saturate(1.2) blur(10px);',
      '  -webkit-backdrop-filter:saturate(1.2) blur(10px);',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .navbar .navbar-brand,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .navbar a{color:#dce9ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer #sidebar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .sidebar,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .sidebar-shortcuts{',
      '  background:rgba(4,8,18,.88)!important;',
      '  border-color:rgba(87,197,255,.16)!important;',
      '  box-shadow:8px 0 34px rgba(0,0,0,.45),inset -1px 0 0 rgba(87,197,255,.12)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .nav-list>li>a{',
      '  background:rgba(12,23,43,.72)!important;',
      '  border:1px solid rgba(87,197,255,.12)!important;',
      '  border-radius:10px;',
      '  color:#a9c8ff!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .nav-list>li>a:hover,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .nav-list>li.active>a{',
      '  background:rgba(26,58,102,.80)!important;',
      '  color:#ffffff!important;',
      '  box-shadow:0 0 22px rgba(87,197,255,.22)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .submenu,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .nav-list>li .submenu{background:rgba(3,7,15,.86)!important;border-color:rgba(87,197,255,.10)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .submenu>li>a{background:rgba(9,18,34,.72)!important;color:#89a7d6!important;border:1px solid rgba(87,197,255,.10)!important;border-radius:8px;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .submenu>li>a:hover,html.' + ROOT_CLASS + '.hbqg-theme-pointer .submenu>li.active>a{background:rgba(42,20,86,.72)!important;color:#e8ddff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .page-content{',
      '  background:rgba(6,12,24,.82)!important;',
      '  border:1px solid rgba(87,197,255,.18)!important;',
      '  border-radius:14px;',
      '  box-shadow:0 24px 60px rgba(0,0,0,.50),inset 0 1px 0 rgba(255,255,255,.04)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .breadcrumbs{background:rgba(8,16,32,.76)!important;border-color:rgba(87,197,255,.16)!important;color:#93add8;box-shadow:0 10px 28px rgba(0,0,0,.28);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .page-header{border-color:rgba(87,197,255,.16)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .page-header h1{color:#e8f2ff!important;text-shadow:0 0 18px rgba(87,197,255,.18);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .widget-box,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .panel,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .box,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .profile-user-info,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .tab-content,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .el-card,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .modal-content,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .el-dialog,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .el-message-box{',
      '  --hbqg-pointer-x:50%;',
      '  --hbqg-pointer-y:50%;',
      '  position:relative;',
      '  overflow:hidden;',
      '  background:radial-gradient(circle at var(--hbqg-pointer-x) var(--hbqg-pointer-y),rgba(87,197,255,.18),transparent 30%),rgba(9,18,34,.86)!important;',
      '  border:1px solid rgba(87,197,255,.20)!important;',
      '  border-radius:14px!important;',
      '  color:#dce9ff!important;',
      '  box-shadow:0 18px 44px rgba(0,0,0,.45),0 0 24px rgba(87,197,255,.08)!important;',
      '  transform:perspective(900px) rotateX(var(--hbqg-tilt-y,0deg)) rotateY(var(--hbqg-tilt-x,0deg));',
      '  transition:box-shadow .18s ease,transform .18s ease,background-color .18s ease;',
      '  will-change:transform;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .widget-header,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .panel-heading,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .el-card__header{background:rgba(12,23,43,.88)!important;border-color:rgba(87,197,255,.16)!important;color:#dce9ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .table>thead>tr>th,html.' + ROOT_CLASS + '.hbqg-theme-pointer table>thead>tr>th,html.' + ROOT_CLASS + '.hbqg-theme-pointer .el-table th{background:#101b31!important;color:#dce9ff!important;border-color:rgba(87,197,255,.14)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .table>tbody>tr>td,html.' + ROOT_CLASS + '.hbqg-theme-pointer table>tbody>tr>td,html.' + ROOT_CLASS + '.hbqg-theme-pointer .el-table td{background:#07111f!important;color:#cbdcf8!important;border-color:rgba(87,197,255,.10)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .table-hover>tbody>tr:hover>td,html.' + ROOT_CLASS + '.hbqg-theme-pointer table>tbody>tr:hover>td{background:#10213b!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .btn,html.' + ROOT_CLASS + '.hbqg-theme-pointer .el-button{background:#10213b!important;border-color:rgba(87,197,255,.22)!important;color:#dce9ff!important;box-shadow:0 10px 24px rgba(0,0,0,.30),0 0 16px rgba(87,197,255,.10)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .btn:hover,html.' + ROOT_CLASS + '.hbqg-theme-pointer .el-button:hover{transform:translateY(-1px);box-shadow:0 12px 28px rgba(0,0,0,.34),0 0 22px rgba(87,197,255,.20)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer input[type=\"text\"],html.' + ROOT_CLASS + '.hbqg-theme-pointer input[type=\"password\"],html.' + ROOT_CLASS + '.hbqg-theme-pointer input[type=\"number\"],html.' + ROOT_CLASS + '.hbqg-theme-pointer select,html.' + ROOT_CLASS + '.hbqg-theme-pointer textarea,html.' + ROOT_CLASS + '.hbqg-theme-pointer .form-control,html.' + ROOT_CLASS + '.hbqg-theme-pointer .el-input__inner,html.' + ROOT_CLASS + '.hbqg-theme-pointer .el-textarea__inner{background:#07111f!important;border-color:rgba(87,197,255,.18)!important;color:#dce9ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-style-switcher--sidebar>a{background:rgba(87,197,255,.10)!important;color:#dce9ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-style-switcher button{background:#10213b;border-color:rgba(87,197,255,.18);color:#a9c8ff;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-style-switcher button.is-active{background:#254d8a;border-color:rgba(87,197,255,.38);color:#fff;}',
      '',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .widget-body,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .widget-main,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .panel-body,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .el-card__body,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .well,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .list-group-item,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .task-list,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .item-list,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .todo-list,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .infobox,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .infobox-container,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .profile-info-row,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .profile-info-name,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .profile-info-value{',
      '  background:#07090d!important;',
      '  color:#cbd3df!important;',
      '  border-color:rgba(151,161,181,.14)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .itemdiv,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .itemdiv>.body,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .dialogs,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .comments{',
      '  background:#07090d!important;',
      '  color:#cbd3df!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .widget-main .text-muted,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .panel-body .text-muted,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .infobox .infobox-content{color:#8791a2!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .widget-main .blue,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .panel-body .blue{color:#8eb2ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .widget-main .red,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .panel-body .red{color:#e99aa4!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .widget-main .green,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .panel-body .green{color:#9fdec4!important;}',
      '',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch body{',
      '  font-family:Inter,-apple-system,BlinkMacSystemFont,\"Segoe UI\",\"PingFang SC\",\"Microsoft YaHei\",Arial,sans-serif;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .nav-list>li>a,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .page-header h1,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .widget-title,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .panel-title,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-style-switcher button{',
      '  font-family:\"Segoe Print\",\"Comic Sans MS\",\"Kaiti SC\",\"KaiTi\",Inter,sans-serif;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .table>tbody>tr>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch table>tbody>tr>td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .el-table td,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .panel-body,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .widget-main{',
      '  font-family:Inter,-apple-system,BlinkMacSystemFont,\"Segoe UI\",\"PingFang SC\",\"Microsoft YaHei\",Arial,sans-serif!important;',
      '  color:#273244!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .widget-box,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .panel,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .el-card{',
      '  border-color:rgba(58,66,86,.56)!important;',
      '  box-shadow:5px 6px 0 rgba(58,66,86,.16)!important;',
      '}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .table>thead>tr>th,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch table>thead>tr>th{',
      '  background:#cfc7ff!important;',
      '  color:#1f2937!important;',
      '}',
      '',
      'html.' + ROOT_CLASS + ' .hbqg-panel{',
      '  color:var(--hbqg-text);',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-hero,',
      'html.' + ROOT_CLASS + ' .hbqg-card,',
      'html.' + ROOT_CLASS + ' .hbqg-log-item,',
      'html.' + ROOT_CLASS + ' .hbqg-qr{',
      '  border:1px solid var(--hbqg-glass-border)!important;',
      '  background:linear-gradient(145deg,rgba(255,255,255,.62),rgba(255,255,255,.34))!important;',
      '  box-shadow:0 14px 34px rgba(27,39,64,.10),inset 0 1px 0 rgba(255,255,255,.72)!important;',
      '}',
      'html.' + ROOT_CLASS + ' .hbqg-title,',
      'html.' + ROOT_CLASS + ' .hbqg-card h3{color:var(--hbqg-text)!important;}',
      'html.' + ROOT_CLASS + ' .hbqg-sub,',
      'html.' + ROOT_CLASS + ' .hbqg-card p,',
      'html.' + ROOT_CLASS + ' .hbqg-log-date{color:var(--hbqg-muted)!important;}',
      'html.' + ROOT_CLASS + ' .hbqg-badge{background:rgba(36,87,214,.12)!important;color:var(--hbqg-primary-strong)!important;}',
      '',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-panel{color:var(--hbqg-oled-text);}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-hero,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-card,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-log-item,',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-qr{background:#0b0d12!important;border-color:var(--hbqg-oled-border)!important;box-shadow:0 18px 42px rgba(0,0,0,.50),inset 0 1px 0 rgba(255,255,255,.035)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-title,html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-card h3,html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-log-version{color:var(--hbqg-oled-text)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-sub,html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-card p,html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-log-date,html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-log-item li{color:#9aa4b5!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-oled .hbqg-badge{background:#11243b!important;color:#9cc8ff!important;}',
      '',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-panel{color:#273244;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-hero,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-card,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-log-item,',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-qr{background:#fffdf1!important;border:2px solid rgba(58,66,86,.46)!important;border-radius:16px 20px 14px 18px!important;box-shadow:5px 6px 0 rgba(58,66,86,.14)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-title,html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-card h3{font-family:\"Segoe Print\",\"Comic Sans MS\",\"Kaiti SC\",\"KaiTi\",Inter,sans-serif;color:#253143!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-sketch .hbqg-badge{background:#ded8ff!important;color:#273244!important;border:1px dashed rgba(58,66,86,.32);}',
      '',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-hero,',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-card,',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-log-item,',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-qr{background:#fff!important;border:4px solid #000!important;border-radius:0!important;box-shadow:6px 6px 0 #0000ff!important;color:#000!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-title,html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-card h3{font-family:Impact,\"Arial Black\",sans-serif;color:#000!important;text-transform:uppercase;text-shadow:3px 3px 0 #ffeb3b;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-sub,html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-card p,html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-log-item li{font-family:Arial,\"Microsoft YaHei\",sans-serif;color:#000!important;font-weight:700;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-anti .hbqg-badge{background:#ff0000!important;color:#fff!important;border:3px solid #000;border-radius:0;box-shadow:3px 3px 0 #ffeb3b;}',
      '',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .hbqg-hero,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .hbqg-card,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .hbqg-log-item,',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .hbqg-qr{background:#fff4fb!important;border:0!important;border-radius:24px!important;box-shadow:12px 16px 30px rgba(129,105,159,.14),inset 7px 7px 15px rgba(255,255,255,.74),inset -7px -7px 15px rgba(224,198,238,.28)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .hbqg-title,html.' + ROOT_CLASS + '.hbqg-theme-clay .hbqg-card h3{color:#384052!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-clay .hbqg-badge{background:#c9f3ff!important;color:#2f405d!important;border-radius:999px;}',
      '',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .hbqg-panel{color:#333;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .hbqg-hero,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .hbqg-card,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .hbqg-log-item,',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .hbqg-qr{background:rgba(255,255,240,.86)!important;border:1px solid rgba(51,51,51,.16)!important;border-radius:2px 14px 2px 14px!important;box-shadow:0 12px 30px rgba(51,51,51,.08)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .hbqg-title{font-family:\"Liu Jian Mao Cao\",\"Ma Shan Zheng\",\"Noto Serif SC\",serif;color:#1a1a1a!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .hbqg-card h3{font-family:\"Ma Shan Zheng\",\"Noto Serif SC\",serif;color:#1a1a1a!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-ink .hbqg-badge{background:#c41e3a!important;color:#fff!important;border-radius:2px;font-family:\"ZCOOL KuaiLe\",cursive;}',
      '',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-hero,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-card,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-log-item,',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-qr{--hbqg-pointer-x:50%;--hbqg-pointer-y:50%;position:relative;overflow:hidden;background:radial-gradient(circle at var(--hbqg-pointer-x) var(--hbqg-pointer-y),rgba(87,197,255,.18),transparent 30%),rgba(9,18,34,.86)!important;border:1px solid rgba(87,197,255,.20)!important;color:#dce9ff!important;box-shadow:0 18px 44px rgba(0,0,0,.45),0 0 24px rgba(87,197,255,.08)!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-title,html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-card h3,html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-log-version{color:#e8f2ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-sub,html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-card p,html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-log-item li{color:#a9c8ff!important;}',
      'html.' + ROOT_CLASS + '.hbqg-theme-pointer .hbqg-badge{background:#254d8a!important;color:#fff!important;}',
      '',
      '@media(max-width:991px){',
      '  html.' + ROOT_CLASS + ' .page-content{margin:10px;padding:14px!important;border-radius:var(--hbqg-radius-md);}',
      '  html.' + ROOT_CLASS + ' .breadcrumbs{margin:0 10px;}',
      '  html.' + ROOT_CLASS + ' .page-header h1{font-size:20px;}',
      '  html.' + ROOT_CLASS + ' .table{font-size:13px;}',
      '}',
      '@media(prefers-reduced-motion:reduce){',
      '  html.' + ROOT_CLASS + ' *,html.' + ROOT_CLASS + ' *:before,html.' + ROOT_CLASS + ' *:after{',
      '    animation-duration:.001ms!important;',
      '    animation-iteration-count:1!important;',
      '    scroll-behavior:auto!important;',
      '    transition-duration:.001ms!important;',
      '  }',
      '}'
    ].join('\n');

    (document.head || document.documentElement).appendChild(style);
  }

  function setEnabled(enabled) {
    if (LAST_ENABLED === enabled) return;
    LAST_ENABLED = enabled;
    ensureStyle();
    document.documentElement.classList.toggle(ROOT_CLASS, enabled);
    document.documentElement.dataset.hbqgProUi = enabled ? 'enabled' : 'disabled';
    if (enabled) {
      applySavedTheme();
      enhanceDom();
      ensureStyleSwitcher();
    } else {
      removeBrandMark();
      removeStyleSwitcher();
    }
  }

  function normalizeTheme(theme) {
    if (theme === 'sketch') return 'sketch';
    if (theme === 'oled') return 'oled';
    if (theme === 'anti') return 'anti';
    if (theme === 'clay') return 'clay';
    if (theme === 'ink') return 'ink';
    if (theme === 'pointer') return 'pointer';
    return 'glass';
  }

  function getSavedTheme() {
    return normalizeTheme(localStorage.getItem(THEME_KEY) || 'glass');
  }

  function setTheme(theme) {
    var next = normalizeTheme(theme);
    localStorage.setItem(THEME_KEY, next);
    THEME_CLASSES.forEach(function (className) {
      document.documentElement.classList.remove(className);
    });
    document.documentElement.classList.add(next === 'sketch' ? 'hbqg-theme-sketch' : next === 'oled' ? 'hbqg-theme-oled' : next === 'anti' ? 'hbqg-theme-anti' : next === 'clay' ? 'hbqg-theme-clay' : next === 'ink' ? 'hbqg-theme-ink' : next === 'pointer' ? 'hbqg-theme-pointer' : 'hbqg-theme-glass');
    if (next === 'ink') ensureInkFonts();
    updateStyleSwitcher(next);
    if (LAST_ENABLED) enhanceDom();
  }

  function applySavedTheme() {
    setTheme(getSavedTheme());
  }

  function ensureStyleSwitcher() {
    var sideNav = document.querySelector('#sidebar .nav-list,.sidebar .nav-list');
    var existing = document.querySelector('.hbqg-style-switcher');

    if (existing && sideNav && !existing.classList.contains('hbqg-style-switcher--sidebar')) {
      existing.remove();
      existing = null;
    }

    if (existing) {
      updateStyleSwitcher(getSavedTheme());
      return;
    }

    if (!document.body) return;

    var bar = document.createElement(sideNav ? 'li' : 'div');
    bar.className = sideNav ? 'hbqg-style-switcher hbqg-style-switcher--sidebar' : 'hbqg-style-switcher hbqg-style-switcher--floating';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', '美化风格切换');
    bar.innerHTML = sideNav ? [
      '<a href="javascript:void(0);" class="dropdown-toggle">',
      '<i class="menu-icon fa fa-sliders"></i>',
      '<span class="menu-text">更改风格</span>',
      '<b class="arrow fa fa-angle-down"></b>',
      '</a>',
      '<b class="arrow"></b>',
      '<div class="hbqg-style-switcher__panel">',
      '<button type="button" data-theme="glass">液态玻璃</button>',
      '<button type="button" data-theme="sketch">手绘</button>',
      '<button type="button" data-theme="oled">暗色模式</button>',
      '<button type="button" data-theme="anti">反设计</button>',
      '<button type="button" data-theme="clay">粘土风</button>',
      '<button type="button" data-theme="ink">水墨</button>',
      '<button type="button" data-theme="pointer">指针跟随</button>',
      '</div>'
    ].join('') : [
      '<span class="hbqg-style-switcher__label">更改风格</span>',
      '<button type="button" data-theme="glass">液态玻璃</button>',
      '<button type="button" data-theme="sketch">手绘</button>',
      '<button type="button" data-theme="oled">暗色模式</button>',
      '<button type="button" data-theme="anti">反设计</button>',
      '<button type="button" data-theme="clay">粘土风</button>',
      '<button type="button" data-theme="ink">水墨</button>',
      '<button type="button" data-theme="pointer">指针跟随</button>'
    ].join('');
    bar.addEventListener('click', function (event) {
      var header = event.target.closest('.hbqg-style-switcher--sidebar > a');
      if (header) {
        event.preventDefault();
        toggleStyleSwitcher(bar);
        return;
      }
      var button = event.target.closest('button[data-theme]');
      if (!button) return;
      setTheme(button.getAttribute('data-theme'));
    });
    if (sideNav && localStorage.getItem(SWITCHER_COLLAPSED_KEY) === '1') {
      bar.classList.add('is-collapsed');
    }
    if (sideNav) {
      var firstMenu = Array.prototype.find.call(sideNav.children, function (item) {
        return item !== bar && !item.classList.contains('hbqg-style-switcher');
      });
      if (firstMenu && firstMenu.nextSibling) sideNav.insertBefore(bar, firstMenu.nextSibling);
      else if (firstMenu) sideNav.appendChild(bar);
      else sideNav.insertBefore(bar, sideNav.firstChild);
    } else {
      document.body.appendChild(bar);
    }
    updateStyleSwitcher(getSavedTheme());
  }

  function toggleStyleSwitcher(bar) {
    var target = bar || document.querySelector('.hbqg-style-switcher--sidebar');
    if (!target) return;
    var collapsed = !target.classList.contains('is-collapsed');
    target.classList.toggle('is-collapsed', collapsed);
    localStorage.setItem(SWITCHER_COLLAPSED_KEY, collapsed ? '1' : '0');
  }

  function ensureInkFonts() {
    if (document.getElementById('hbqg-ink-fonts')) return;
    var link = document.createElement('link');
    link.id = 'hbqg-ink-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Liu+Jian+Mao+Cao&family=Ma+Shan+Zheng&family=Zhi+Mang+Xing&family=ZCOOL+XiaoWei&family=ZCOOL+KuaiLe&family=Noto+Serif+SC:wght@300;700&display=swap';
    (document.head || document.documentElement).appendChild(link);
  }

  function updateStyleSwitcher(theme) {
    var current = normalizeTheme(theme);
    Array.prototype.forEach.call(document.querySelectorAll('.hbqg-style-switcher button[data-theme]'), function (button) {
      var active = button.getAttribute('data-theme') === current;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function removeStyleSwitcher() {
    Array.prototype.forEach.call(document.querySelectorAll('.hbqg-style-switcher'), function (bar) {
      bar.remove();
    });
  }

  function addBrandMark() {
    if (document.querySelector('.hbqg-pro-brand-mark')) return;
    var target = document.querySelector('.navbar .navbar-brand, .navbar-brand, #navbar .navbar-header');
    if (!target) return;

    var mark = document.createElement('span');
    mark.className = 'hbqg-pro-brand-mark';
    mark.textContent = '墨的UI美化版';
    target.insertAdjacentElement('afterend', mark);
  }

  function removeBrandMark() {
    Array.prototype.forEach.call(document.querySelectorAll('.hbqg-pro-brand-mark'), function (mark) {
      mark.remove();
    });
  }

  function enhanceTables() {
    var tables = document.querySelectorAll('.page-content table.table, .page-content .table');
    Array.prototype.forEach.call(tables, function (table) {
      if (table.dataset.hbqgProTable === '1') return;
      table.dataset.hbqgProTable = '1';
      table.setAttribute('data-hbqg-table', 'true');
    });
  }

  function applySketchDrawMarks() {
    if (!document.documentElement.classList.contains('hbqg-theme-sketch')) return;
    var targets = document.querySelectorAll('.page-content .widget-box,.page-content .panel,.page-content .el-card,.page-content table tbody tr');
    Array.prototype.forEach.call(targets, function (node) {
      if (node.dataset.hbqgDrawn === '1') return;
      node.dataset.hbqgDrawn = '1';
      node.classList.add('hbqg-drawn');
    });
  }

  function tagPage() {
    var path = location.pathname;
    var root = document.documentElement;
    if (path.indexOf('/score') >= 0 || path.indexOf('scoreQuery') >= 0) root.dataset.hbqgPage = 'score';
    else if (path.indexOf('/login') >= 0) root.dataset.hbqgPage = 'login';
    else if (path.indexOf('/course') >= 0) root.dataset.hbqgPage = 'course';
    else root.dataset.hbqgPage = 'general';
  }

  function rewriteSystemName() {
    var targetName = '墨的UI美化版';
    var patterns = [/URP\s*高校教务管理系统/g, /高校教务管理系统/g];

    function replaceText(value) {
      var next = value;
      for (var i = 0; i < patterns.length; i++) {
        next = next.replace(patterns[i], targetName);
      }
      return next;
    }

    document.title = replaceText(document.title || '');

    if (!document.body) return;
    function replaceNodeText(node, depth) {
      if (!node || depth > 3) return;
      Array.prototype.forEach.call(node.childNodes || [], function (child) {
        if (child.nodeType === Node.TEXT_NODE) {
          child.nodeValue = replaceText(child.nodeValue || '');
        } else if (child.nodeType === Node.ELEMENT_NODE && !/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/i.test(child.tagName)) {
          replaceNodeText(child, depth + 1);
        }
      });
    }

    var targets = document.querySelectorAll('.navbar-brand,.navbar-header,.page-header h1,.breadcrumbs,h1,h2,h3,legend,title');
    Array.prototype.forEach.call(targets, function (node) {
      if (!node || !node.textContent) return;
      replaceNodeText(node, 0);
    });
  }

  function enhanceDom() {
    tagPage();
    addBrandMark();
    ensureStyleSwitcher();
    enhanceTables();
    applySketchDrawMarks();
  }

  function bindSketchCompletionAnimation() {
    if (document.documentElement.dataset.hbqgSketchClickBound === '1') return;
    document.documentElement.dataset.hbqgSketchClickBound = '1';
    document.addEventListener('click', function (event) {
      if (!LAST_ENABLED || !document.documentElement.classList.contains('hbqg-theme-sketch')) return;
      var target = event.target.closest('input[type="checkbox"],.btn-success,.el-button--success,[data-action*="complete"],[data-action*="finish"]');
      if (!target) return;
      var row = target.closest('tr,li,.task-item,.el-card,.panel,.widget-box');
      if (!row) return;
      row.classList.remove('hbqg-sketch-complete');
      row.offsetWidth;
      row.classList.add('hbqg-sketch-complete');
      setTimeout(function () {
        row.classList.remove('hbqg-sketch-complete');
      }, 900);
    }, true);
  }

  function bindPointerTracking() {
    if (document.documentElement.dataset.hbqgPointerBound === '1') return;
    document.documentElement.dataset.hbqgPointerBound = '1';
    var activeCard = null;
    var latestEvent = null;
    var frame = 0;
    var selector = '.widget-box,.panel,.box,.tab-content,.el-card,.modal-content,.el-dialog,.el-message-box,.hbqg-hero,.hbqg-card,.hbqg-log-item,.hbqg-qr';

    function update() {
      frame = 0;
      if (!latestEvent || !activeCard) return;
      var rect = activeCard.getBoundingClientRect();
      var x = latestEvent.clientX - rect.left;
      var y = latestEvent.clientY - rect.top;
      var px = Math.max(0, Math.min(100, x / rect.width * 100));
      var py = Math.max(0, Math.min(100, y / rect.height * 100));
      var tiltX = (px - 50) / 50 * 1.8;
      var tiltY = (50 - py) / 50 * 1.4;
      activeCard.style.setProperty('--hbqg-pointer-x', px.toFixed(2) + '%');
      activeCard.style.setProperty('--hbqg-pointer-y', py.toFixed(2) + '%');
      activeCard.style.setProperty('--hbqg-tilt-x', tiltX.toFixed(2) + 'deg');
      activeCard.style.setProperty('--hbqg-tilt-y', tiltY.toFixed(2) + 'deg');
    }

    document.addEventListener('pointermove', function (event) {
      if (!LAST_ENABLED || !document.documentElement.classList.contains('hbqg-theme-pointer')) return;
      var card = event.target.closest(selector);
      if (!card) return;
      activeCard = card;
      latestEvent = event;
      if (!frame) frame = requestAnimationFrame(update);
    }, { passive: true });

    document.addEventListener('pointerout', function (event) {
      if (!activeCard || !document.documentElement.classList.contains('hbqg-theme-pointer')) return;
      if (event.relatedTarget && activeCard.contains(event.relatedTarget)) return;
      activeCard.style.removeProperty('--hbqg-tilt-x');
      activeCard.style.removeProperty('--hbqg-tilt-y');
      activeCard = null;
      latestEvent = null;
    }, { passive: true });
  }

  function scheduleEnhance() {
    if (ENHANCE_TIMER) return;
    ENHANCE_TIMER = setTimeout(function () {
      ENHANCE_TIMER = null;
      if (LAST_ENABLED) enhanceDom();
    }, 160);
  }

  function syncState() {
    getAssistantBeautifyState().then(function (assistantState) {
      if (assistantState === null) {
        setEnabled(true);
        return;
      }

      setEnabled(assistantState);
    });
  }

  function start() {
    ensureStyle();
    bindSketchCompletionAnimation();
    bindPointerTracking();
    syncState();
    setInterval(syncState, 5000);
    new MutationObserver(function () {
      if (LAST_ENABLED) scheduleEnhance();
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.documentElement) {
    start();
  } else {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  }
})();
