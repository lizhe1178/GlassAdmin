/*!
 * GlassAdmin 1.0.1 —— 后台左侧玻璃菜单
 * 只做 DOM 重排：把 Typecho 顶部导航原样搬到左侧玻璃栏，不删除任何原有链接
 *
 * 兼容两种菜单结构：
 *   Typecho 1.3+ : <header class="typecho-head-nav"><nav><menu><li class="focus"><a>父级</a><menu><li>子级</li></menu></li>
 *   Typecho 1.2  : <div class="typecho-head-nav"><nav id="typecho-nav-list"><ul class="root focus"><li class="parent"><a>父级</a></li><ul class="child"><li>子级</li></ul></ul>
 */
(function () {
    'use strict';

    var CFG = window.GA_CFG || {};
    var root = document.documentElement;
    var KEY_DARK = 'ga_theme_dark';
    var KEY_MINI = 'ga_theme_mini';

    /* ---------------- 图标 ---------------- */
    var SVG = {
        dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
        write: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5 17.5 10.5"/></svg>',
        manage: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 7.5 12 12l9-4.5L12 3z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>',
        setting: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6 1.7 1.7 0 0 0 10 3.04V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v0a1.7 1.7 0 0 0 1.56 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/></svg>',
        ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><path d="M13 7h4a2 2 0 0 1 2 2v4"/></svg>',
        dot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/></svg>',
        caret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
        search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
        moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
        sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
        collapse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>',
        burger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
    };

    function el(tag, cls, html) {
        var node = document.createElement(tag);
        if (cls) { node.className = cls; }
        if (html != null) { node.innerHTML = html; }
        return node;
    }

    function text(node) {
        return (node.textContent || '').replace(/\s+/g, ' ').trim();
    }

    function hasClass(node, name) {
        return new RegExp('(^|\\s)' + name + '(\\s|$)').test(node.className || '');
    }

    /** 遍历直接子元素（避免 li 里嵌套的 menu/li 被误读成一级项） */
    function eachChild(parent, tag, fn) {
        if (!parent) { return; }
        var kids = parent.children;
        for (var i = 0; i < kids.length; i++) {
            if (!tag || kids[i].tagName === tag) { fn(kids[i], i); }
        }
    }

    function pickIcon(label) {
        if (!label) { return 'dot'; }
        if (/控制台|概要|首页|欢迎|仪表/.test(label)) { return 'dash'; }
        if (/撰写|写作|文章|页面/.test(label)) { return 'write'; }
        if (/管理|内容|评论|分类|标签|文件|用户|附件/.test(label)) { return 'manage'; }
        if (/设置|外观|插件|备份|升级|配置/.test(label)) { return 'setting'; }
        return 'ext';
    }

    function readLS(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }

    function writeLS(key, val) {
        try { localStorage.setItem(key, val); } catch (e) {}
    }

    /* ---------------- 读取原始菜单 ---------------- */
    function readGroups(headNav) {
        var groups = [];

        /* ---------- Typecho 1.3+ ---------- */
        var rootMenu = headNav.querySelector('nav > menu') || headNav.querySelector('menu');
        if (rootMenu) {
            eachChild(rootMenu, 'LI', function (li) {
                if (hasClass(li, 'operate')) { return; }

                var parentLink = null;
                eachChild(li, 'A', function (a) { if (!parentLink) { parentLink = a; } });
                if (!parentLink) { return; }

                var group = {
                    label: text(parentLink),
                    href: parentLink.getAttribute('href') || '#',
                    items: [],
                    active: hasClass(li, 'focus')
                };

                var subMenu = null;
                eachChild(li, 'MENU', function (m) { if (!subMenu) { subMenu = m; } });
                if (subMenu) {
                    eachChild(subMenu, 'LI', function (subLi) {
                        var subLink = subLi.querySelector('a');
                        if (!subLink) { return; }
                        var active = hasClass(subLi, 'focus');
                        if (active) { group.active = true; }
                        group.items.push({
                            label: text(subLink),
                            href: subLink.getAttribute('href') || '#',
                            active: active
                        });
                    });
                }
                groups.push(group);
            });
            if (groups.length) { return groups; }
        }

        /* ---------- Typecho 1.2.x ---------- */
        var navList = headNav.querySelector('#typecho-nav-list');
        if (!navList) { return groups; }

        eachChild(navList, 'UL', function (rootUl) {
            var parentLink = rootUl.querySelector('li.parent > a') || rootUl.querySelector('li > a');
            if (!parentLink) { return; }

            var group = {
                label: text(parentLink),
                href: parentLink.getAttribute('href') || '#',
                items: [],
                active: hasClass(rootUl, 'focus')
            };

            var childUl = null;
            eachChild(rootUl, 'UL', function (ul) { if (!childUl) { childUl = ul; } });
            eachChild(childUl, 'LI', function (li) {
                if (hasClass(li, 'return')) { return; }
                var link = li.querySelector('a');
                if (!link) { return; }
                var active = hasClass(li, 'focus');
                if (active) { group.active = true; }
                group.items.push({
                    label: text(link),
                    href: link.getAttribute('href') || '#',
                    active: active
                });
            });

            groups.push(group);
        });

        return groups;
    }

    /* ---------------- 构建侧栏 ---------------- */
    function build(groups, operate) {
        var site = CFG.site || document.title.split('-')[0] || 'Typecho';
        var side = el('aside');
        side.id = 'ga-side';

        /* 头部 */
        var head = el('div', 'ga-head');
        var brand = el('div', 'ga-brand');
        var logo = el('span', 'ga-logo');
        var qq = CFG.qq ? String(CFG.qq).replace(/\D/g, '') : '';

        if (qq) {
            var face = document.createElement('img');
            face.className = 'ga-avatar-img';
            face.src = 'https://q1.qlogo.cn/g?b=qq&nk=' + qq + '&s=100';
            face.alt = site;
            face.loading = 'lazy';
            face.referrerPolicy = 'no-referrer';
            face.addEventListener('error', function () {
                logo.removeChild(face);
                logo.textContent = (site.charAt(0) || 'T').toUpperCase();
            });
            logo.appendChild(face);
        } else {
            logo.textContent = (site.charAt(0) || 'T').toUpperCase();
        }

        var brandText = el('span', 'ga-brand-t');
        var brandName = el('b');
        brandName.textContent = site;
        var brandSub = el('small');
        brandSub.textContent = '管理后台';
        brandText.appendChild(brandName);
        brandText.appendChild(brandSub);

        brand.appendChild(logo);
        brand.appendChild(brandText);

        var collapseBtn = el('button', 'ga-icon-btn ga-collapse', SVG.collapse);
        collapseBtn.type = 'button';
        collapseBtn.title = '收起 / 展开菜单';
        collapseBtn.addEventListener('click', function () {
            var mini = root.classList.toggle('ga-mini');
            writeLS(KEY_MINI, mini ? '1' : '0');
        });

        head.appendChild(brand);
        head.appendChild(collapseBtn);

        /* 搜索 */
        var search = el('div', 'ga-search', SVG.search);
        var input = document.createElement('input');
        input.type = 'search';
        input.placeholder = '搜索菜单…';
        input.setAttribute('aria-label', '搜索菜单');
        search.appendChild(input);

        /* 菜单 */
        var nav = el('nav', 'ga-nav');
        var hasOpen = false;

        groups.forEach(function (group) {
            var wrap = el('div', 'ga-group' + (group.active ? ' active' : ''));

            var parent = el('a', 'ga-parent');
            parent.href = group.href;
            parent.appendChild(el('span', 'ga-ico', SVG[pickIcon(group.label)]));

            var label = el('span', 'ga-label');
            label.textContent = group.label;
            parent.appendChild(label);

            if (group.items.length) {
                parent.appendChild(el('span', 'ga-caret', SVG.caret));

                var sub = el('div', 'ga-sub');
                group.items.forEach(function (item) {
                    var link = el('a', 'ga-item' + (item.active ? ' active' : ''));
                    link.href = item.href;
                    link.textContent = item.label;
                    link.title = item.label;
                    sub.appendChild(link);
                });

                // 收起状态下点父级先展开，展开后再点才跳转
                parent.addEventListener('click', function (e) {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) { return; }
                    if (!wrap.classList.contains('open')) {
                        e.preventDefault();
                        wrap.classList.add('open');
                    }
                });

                var caret = parent.querySelector('.ga-caret');
                caret.addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    wrap.classList.toggle('open');
                });

                wrap.appendChild(parent);
                wrap.appendChild(sub);

                if (group.active && !hasOpen) {
                    wrap.classList.add('open');
                    hasOpen = true;
                }
            } else {
                wrap.appendChild(parent);
            }

            nav.appendChild(wrap);
        });

        if (!hasOpen) {
            var first = nav.querySelector('.ga-group');
            if (first && first.querySelector('.ga-sub')) { first.classList.add('open'); }
        }

        var empty = el('div', 'ga-empty');
        empty.textContent = '没有匹配的菜单';
        nav.appendChild(empty);

        /* 底部 */
        var foot = el('div', 'ga-foot');
        var tools = el('div', 'ga-tools');

        var themeBtn = el('button', 'ga-icon-btn ga-theme');
        themeBtn.type = 'button';
        themeBtn.title = '切换浅色 / 深色';
        themeBtn.addEventListener('click', function () {
            var dark = root.classList.toggle('ga-dark');
            writeLS(KEY_DARK, dark ? '1' : '0');
            renderThemeIcon(themeBtn);
        });

        var miniBtn = el('button', 'ga-icon-btn ga-mini-btn', SVG.collapse);
        miniBtn.type = 'button';
        miniBtn.title = '收起为图标栏';
        miniBtn.addEventListener('click', function () {
            var mini = root.classList.toggle('ga-mini');
            writeLS(KEY_MINI, mini ? '1' : '0');
        });

        tools.appendChild(themeBtn);
        tools.appendChild(miniBtn);
        foot.appendChild(tools);

        /* 用户区：两种结构都只搬 <a>，1.3 的 li.operate 不留进侧栏 */
        if (operate) {
            var user = el('div', 'ga-user');
            var box = el('div', 'operate');
            var anchors = operate.querySelectorAll('a');
            for (var i = 0; i < anchors.length; i++) {
                box.appendChild(anchors[i]);
            }
            if (box.children.length) {
                user.appendChild(box);
                foot.appendChild(user);
            }
        }

        side.appendChild(head);
        side.appendChild(search);
        side.appendChild(nav);
        side.appendChild(foot);

        renderThemeIcon(themeBtn);

        /* 移动端 */
        var burger = el('button', 'ga-burger', SVG.burger);
        burger.type = 'button';
        burger.setAttribute('aria-label', '打开菜单');
        var mask = el('div', 'ga-mask');

        burger.addEventListener('click', function () { root.classList.toggle('ga-open'); });
        mask.addEventListener('click', function () { root.classList.remove('ga-open'); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { root.classList.remove('ga-open'); }
        });

        document.body.appendChild(side);
        document.body.appendChild(mask);
        document.body.appendChild(burger);

        /* 搜索过滤 */
        input.addEventListener('input', function () {
            var q = input.value.trim().toLowerCase();
            var visible = 0;

            Array.prototype.forEach.call(nav.querySelectorAll('.ga-group'), function (group) {
                var labelNode = group.querySelector('.ga-label');
                var groupLabel = labelNode ? labelNode.textContent.toLowerCase() : '';
                var hit = 0;

                Array.prototype.forEach.call(group.querySelectorAll('.ga-item'), function (item) {
                    var match = !q
                        || item.textContent.toLowerCase().indexOf(q) > -1
                        || groupLabel.indexOf(q) > -1;
                    item.classList.toggle('hide', !match);
                    if (match) { hit++; }
                });

                if (!group.querySelector('.ga-item')) {
                    hit = (!q || groupLabel.indexOf(q) > -1) ? 1 : 0;
                }

                group.classList.toggle('hide', q !== '' && hit === 0);
                if (q && hit > 0) {
                    group.classList.add('open');
                    visible++;
                }
            });

            nav.classList.toggle('is-empty', q !== '' && visible === 0);
        });
    }

    function renderThemeIcon(btn) {
        if (!btn) { return; }
        var dark = root.classList.contains('ga-dark');
        btn.innerHTML = (dark ? SVG.sun : SVG.moon) + '<span>' + (dark ? '浅色' : '深色') + '</span>';
    }

    /* ---------------- 控制台首页：三卡快捷入口 ---------------- */
    function buildDashboard() {
        var dash = document.querySelector('.typecho-dashboard');
        if (!dash || dash.querySelector('.ga-dash-cards')) { return; }

        var list = dash.querySelector('#start-link');
        if (!list) { return; }

        var firstLink = list.querySelector('a');
        var base = firstLink ? (firstLink.getAttribute('href') || '').replace(/[^\/]*(\?.*)?$/, '') : '';
        var themeDir = (window.GA_CFG && window.GA_CFG.themedir) ? String(window.GA_CFG.themedir) : '';

        // 少数入口需要带参数，不能直接 base + 文件名
        var hrefMap = {
            'theme-editor.php': 'theme-editor.php' + (themeDir ? '?theme=' + encodeURIComponent(themeDir) + '&file=index.php' : '')
        };

        // 文件名 → 卡片上显示的文案
        var alias = {
            'write-post.php': '撰写文章',
            'write-page.php': '创建页面',
            'manage-comments.php': '评论管理',
            'manage-tags.php': '标签管理',
            'manage-users.php': '用户管理',
            'manage-medias.php': '文件管理',
            'manage-pages.php': '独立页面',
            'manage-posts.php': '管理文章',
            'options-theme.php': '当前主题设置',
            'themes.php': '主题管理',
            'theme-editor.php': '编辑主题',
            'plugins.php': '插件管理',
            'options-general.php': '系统设置'
        };

        // 「当前主题设置」改成动态名字：用的是哪套主题，就显示「xx主题设置」
        var cfgAll = window.GA_CFG || {};
        var themeName = cfgAll.theme ? String(cfgAll.theme) : '';
        if (themeName) {
            alias['options-theme.php'] = (/主题$/.test(themeName) ? themeName + '设置' : themeName + '主题设置');
        }

        var items = {};      // 文件名 → li
        var extras = [];     // 没归到固定分组的现有项
        var isAdmin = false; // 有「更换外观」才认为能管主题
        var canEdit = false; // 有「创建页面」才认为能管独立页面

        // href 结构异常（相对链接、带 # 等）时，退回按链接文字认项
        var byName = {
            '撰写新文章': 'write-post.php',
            '撰写文章': 'write-post.php',
            '创建页面': 'write-page.php',
            '独立页面': 'manage-pages.php',
            '管理文章': 'manage-posts.php',
            '评论': 'manage-comments.php',
            '评论管理': 'manage-comments.php',
            '标签': 'manage-tags.php',
            '标签管理': 'manage-tags.php',
            '用户': 'manage-users.php',
            '用户管理': 'manage-users.php',
            '文件': 'manage-medias.php',
            '文件管理': 'manage-medias.php',
            '媒体': 'manage-medias.php',
            '媒体库': 'manage-medias.php',
            '附件': 'manage-medias.php',
            '更换外观': 'themes.php',
            '主题管理': 'themes.php',
            '编辑外观': 'theme-editor.php',
            '编辑主题': 'theme-editor.php',
            '编辑模板': 'theme-editor.php',
            '当前主题设置': 'options-theme.php',
            '插件管理': 'plugins.php',
            '系统设置': 'options-general.php'
        };

        eachChild(list, 'LI', function (li) {
            var a = li.querySelector('a');
            if (!a) { return; }

            var href = a.getAttribute('href') || '';
            var file = href.split('?')[0].split('/').pop() || '';
            var name = text(a);

            if (!alias[file] && byName[name]) { file = byName[name]; }

            if (file === 'themes.php' || /外观|主题/.test(name)) { isAdmin = true; }
            if (file === 'write-page.php' || /撰写|文章|页面/.test(name)) { canEdit = true; }

            if (alias[file]) {
                a.textContent = alias[file];   // 「撰写新文章」统一成「撰写文章」
                if (!items[file]) {
                    items[file] = li;
                } else {
                    extras.push(li);
                }
            } else {
                extras.push(li);
            }
        });

        function ensure(file, allowed) {
            if (items[file]) { return items[file]; }
            if (!allowed || !base) { return null; }

            var li = document.createElement('li');
            var a = document.createElement('a');
            a.href = base + (hrefMap[file] || file);
            a.textContent = alias[file] || file;
            li.appendChild(a);
            items[file] = li;
            return li;
        }

        // 补上原有导航里没有的入口
        ensure('write-post.php', true);
        ensure('write-page.php', canEdit);
        ensure('manage-comments.php', canEdit);
        ensure('manage-tags.php', canEdit);
        ensure('manage-users.php', isAdmin);
        ensure('manage-medias.php', canEdit);
        ensure('options-theme.php', isAdmin);
        ensure('themes.php', isAdmin);
        ensure('theme-editor.php', isAdmin);
        ensure('plugins.php', isAdmin);
        ensure('options-general.php', isAdmin);

        var layout = [
            { title: '内容管理：', tone: 'ga-t-blue', files: ['write-post.php', 'write-page.php', 'manage-comments.php', 'manage-tags.php', 'manage-users.php', 'manage-medias.php'] },
            { title: '主题管理：', tone: 'ga-t-cyan', files: ['options-theme.php', 'themes.php', 'theme-editor.php'] },
            { title: '其他：', tone: 'ga-t-red', files: ['plugins.php', 'options-general.php'] }
        ];

        var wrap = el('div', 'ga-dash-cards');

        layout.forEach(function (group) {
            var box = el('ul', 'ga-dash-btns');

            group.files.forEach(function (file) {
                if (items[file]) {
                    box.appendChild(items[file]);
                    delete items[file];
                }
            });

            // 没被固定分组收走的项，统一塞进「其他」
            if (group.title === '其他：') {
                extras.forEach(function (li) { box.appendChild(li); });
                extras = [];

                Object.keys(items).forEach(function (file) {
                    box.appendChild(items[file]);
                    delete items[file];
                });
            }

            if (!box.children.length) { return; }

            // 只有 1～2 个入口的卡改成两列，长名字（如「多元主题设置」）也不会挤出格子
            if (box.children.length <= 2) {
                box.className = 'ga-dash-btns ga-cols-2';
            }

            var card = el('div', 'ga-dash-card ' + group.tone);
            var head = el('h4');
            head.textContent = group.title;
            card.appendChild(head);
            card.appendChild(box);
            wrap.appendChild(card);
        });

        if (!wrap.children.length) { return; }

        list.parentNode.insertBefore(wrap, list);
        list.style.display = 'none';

        // 官方日志那栏在卡片版里不展示，保持「最近文章 / 最近回复」两栏
        var latest = dash.querySelectorAll('.latest-link');
        if (latest.length > 2) {
            var third = latest[2].closest('[class*="col-"]');
            if (third) { third.style.display = 'none'; }
        }

        // 最下面再加「插件说明 + Typecho 页脚」两卡
        var row = dash.querySelector('.row.typecho-page-main');
        if (row && !row.querySelector('.ga-home-cards')) {
            row.appendChild(buildInfoCards());
        }
    }

    /* ---------------- 卡片外壳 ---------------- */
    /** 版本号比较：a > b 返回 1，相等 0，小于 -1 */
    function cmpVer(a, b) {
        var pa = String(a).replace(/^v/i, '').split(/[.\-+]/);
        var pb = String(b).replace(/^v/i, '').split(/[.\-+]/);
        var n = Math.max(pa.length, pb.length);

        for (var i = 0; i < n; i++) {
            var x = parseInt(pa[i], 10);
            var y = parseInt(pb[i], 10);
            if (isNaN(x)) { x = 0; }
            if (isNaN(y)) { y = 0; }
            if (x > y) { return 1; }
            if (x < y) { return -1; }
        }

        return 0;
    }

    function cardBox(title) {
        var box = el('section', 'ga-card2');
        var head = el('h4');
        head.textContent = title;
        var bd = el('div', 'bd');
        box.appendChild(head);
        box.appendChild(bd);
        return box;
    }

    /** 插件说明卡（单卡，控制台首页下方；不再搬 Typecho 页脚） */
    function buildInfoCards() {
        var home = CFG.home || 'https://www.xs2012.cn';
        var author = CFG.author || '李哲';
        var ver = CFG.ver || '1.0.0';

        var grid = el('div', 'ga-home-cards ga-home-single');

        var note = cardBox('插件说明');
        var bd = note.querySelector('.bd');

        var brand = el('p', 'ga-note-brand');
        brand.textContent = 'GlassAdmin';
        bd.appendChild(brand);

        var intro = el('p');
        intro.innerHTML = 'GlassAdmin 是一款即装即用的 Typecho 后台美化插件：把顶部导航搬到左侧，做成半透明磨砂玻璃竖排菜单，'
            + '并把内容区、表格、表单统一成玻璃卡片。全程走插件钩子，<b>不修改任何 Typecho 官方文件</b>，停用即还原。';
        bd.appendChild(intro);

        var by = el('p', 'ga-note-meta');
        by.appendChild(document.createTextNode('作者：'));
        var byLink = el('a');
        byLink.href = home;
        byLink.target = '_blank';
        byLink.rel = 'noopener';
        byLink.textContent = author;
        by.appendChild(byLink);
        bd.appendChild(by);

        var repo = CFG.repo || '';
        var upUrl = repo ? 'https://github.com/' + repo : home;

        var up = el('p', 'ga-note-meta');
        up.appendChild(document.createTextNode('更新地址：'));
        var upLink = el('a');
        upLink.href = upUrl;
        upLink.target = '_blank';
        upLink.rel = 'noopener';
        upLink.textContent = upUrl;
        up.appendChild(upLink);
        bd.appendChild(up);

        /* 版本行：绿=最新版，红=需要更新并给「更新」按钮 */
        var latest = CFG.latest ? String(CFG.latest) : '';
        var hasNew = latest !== '' && cmpVer(latest, ver) > 0;

        var verLine = el('p', 'ga-note-meta ga-ver-line');
        verLine.appendChild(document.createTextNode('当前版本：'));

        var verTag = el('span', 'ga-ver-tag ' + (hasNew ? 'is-old' : 'is-new'));
        verTag.textContent = 'v' + ver;
        verLine.appendChild(verTag);

        if (hasNew) {
            var badge = el('span', 'ga-ver-badge is-old');
            badge.textContent = '需要更新 → v' + latest;
            verLine.appendChild(badge);

            var btn = el('a', 'ga-update-btn');
            btn.href = CFG.dlink || upUrl;
            btn.target = '_blank';
            btn.rel = 'noopener';
            btn.textContent = '更新';
            verLine.appendChild(btn);
        } else {
            var okBadge = el('span', 'ga-ver-badge is-new');
            okBadge.textContent = latest ? '最新版' : '最新版（未配置更新源）';
            verLine.appendChild(okBadge);
        }

        bd.appendChild(verLine);

        grid.appendChild(note);

        return grid;
    }

    /* ---------------- 启动 ---------------- */
    function init() {
        var headNav = document.querySelector('.typecho-head-nav');
        if (!headNav || document.getElementById('ga-side')) { return; }

        var groups = readGroups(headNav);
        var operate = headNav.querySelector('.operate');

        root.classList.add('ga-admin');
        build(groups, operate);
        buildDashboard();

        // 原导航保留在 DOM 里但不再显示，避免依赖它的脚本报错
        headNav.style.display = 'none';
        headNav.setAttribute('aria-hidden', 'true');

        // 撰写页进入全屏编辑时让位
        try {
            var syncFullscreen = function () {
                root.classList.toggle('ga-fs', document.body.classList.contains('fullscreen'));
            };
            syncFullscreen();
            new MutationObserver(syncFullscreen).observe(document.body, {
                attributes: true,
                attributeFilter: ['class']
            });
        } catch (e) {}

        // 首屏稳定后再打开过渡动画
        requestAnimationFrame(function () {
            setTimeout(function () { root.classList.add('ga-anim'); }, 30);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
