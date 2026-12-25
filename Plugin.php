<?php

namespace TypechoPlugin\GlassAdmin;

use Typecho\Plugin\PluginInterface;
use Typecho\Widget\Helper\Form;
use Typecho\Widget\Helper\Form\Element\Select;
use Typecho\Widget\Helper\Form\Element\Text;
use Typecho\Widget\Helper\Form\Element\Textarea;
use Widget\Options;

if (!defined('__TYPECHO_ROOT_DIR__')) {
    exit;
}

/**
 * Typecho 后台玻璃拟态美化（左侧竖排透明玻璃菜单）
 *
 * @package GlassAdmin
 * @author 李哲
 * @version 1.1.0
 * @link https://xs2012.cn
 */
class Plugin implements PluginInterface
{
    const VERSION = '1.1.0';
    const NAME    = 'GlassAdmin';

    /** 是否已经通过 admin/header.php 注入过头信息 */
    private static $headDone = false;

    /** 当前主题名称缓存 */
    private static $themeName = null;

    /** GitHub 版本检查结果缓存 */
    private static $remote = null;

    /* ------------------------------------------------------------------
     * 生命周期
     * ---------------------------------------------------------------- */

    /**
     * 启用插件
     */
    public static function activate()
    {
        \Typecho\Plugin::factory('admin/header.php')->header = __CLASS__ . '::hookHeader';
        \Typecho\Plugin::factory('admin/footer.php')->begin = __CLASS__ . '::hookFooterBegin';

        return _t('GlassAdmin 已启用，刷新后台任意页面即可看到左侧玻璃菜单。');
    }

    /**
     * 禁用插件
     */
    public static function deactivate()
    {
        return _t('GlassAdmin 已停用，后台恢复 Typecho 默认样式。');
    }

    /* ------------------------------------------------------------------
     * 钩子
     * ---------------------------------------------------------------- */

    /**
     * admin/header.php -> header，把样式与脚本塞进 </head>
     *
     * @param string $header 已有的 head 内容
     * @return string
     */
    public static function hookHeader($header)
    {
        self::$headDone = true;

        return $header . self::markup();
    }

    /**
     * admin/footer.php -> begin，兜底注入（例如 1.2 之前只取值不回填的版本）
     */
    public static function hookFooterBegin()
    {
        if (self::$headDone) {
            return;
        }

        echo self::markup();
    }

    /* ------------------------------------------------------------------
     * 输出
     * ---------------------------------------------------------------- */

    /**
     * 生成要注入的 HTML 片段
     *
     * @return string
     */
    private static function markup()
    {
        $cfg  = self::conf();
        $css  = self::assetUrl('assets/admin.css');
        $js   = self::assetUrl('assets/admin.js');
        $site = (string) self::options()->title;
        $wall = '';
        $upd  = self::remoteUpdate();

        if (!empty($cfg['wallpaper'])) {
            $wall = '--ga-wall:url("' . str_replace(array('"', "\n", "\r"), '', $cfg['wallpaper']) . '");';
        }

        $vars = sprintf(
            ':root{--ga-accent:%s;--ga-alpha:%s;--ga-blur:%dpx;--ga-radius:%dpx;%s}',
            $cfg['accent'],
            rtrim(rtrim(number_format($cfg['glass'] / 100, 2, '.', ''), '0'), '.'),
            (int) $cfg['blur'],
            (int) $cfg['radius'],
            $wall
        );

        $boot = array(
            'site'   => $site,
            'dark'   => (int) $cfg['dark'],
            'mini'   => (int) $cfg['mini'],
            'ver'    => self::VERSION,
            'author' => '李哲',
            'home'   => 'https://www.xs2012.cn',
            'tc'     => (string) self::options()->version,
            'theme'  => self::themeName(),
            'themedir' => (string) self::options()->theme,
            'repo'   => (string) $cfg['repo'],
            'latest' => $upd['version'],
            'dlink'  => trim((string) $cfg['repo']) !== ''
                ? 'https://github.com/' . trim((string) $cfg['repo'])
                : $upd['download'],
            'notes'  => $upd['notes'],
            'qq'     => (string) $cfg['qq'],
        );

        $json = json_encode(
            $boot,
            JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
        );

        $darkDefault = (int) $cfg['dark'] ? 'true' : 'false';
        $miniDefault = (int) $cfg['mini'] ? 'true' : 'false';

        $html  = "\n<!-- GlassAdmin " . self::VERSION . " -->\n";
        $html .= '<link rel="stylesheet" href="' . $css . '">' . "\n";
        $html .= '<style id="ga-vars">' . $vars . '</style>' . "\n";
        $html .= '<script>window.GA_CFG=' . $json . ';(function(){try{'
               . 'var d=localStorage.getItem("ga_theme_dark"),m=localStorage.getItem("ga_theme_mini"),h=document.documentElement;'
               . 'if(d?d==="1":' . $darkDefault . '){h.className+=" ga-dark";}'
               . 'if(m?m==="1":' . $miniDefault . '){h.className+=" ga-mini";}'
               . '}catch(e){}})();</script>' . "\n";
        $html .= '<script src="' . $js . '" defer></script>' . "\n";

        if (!empty($cfg['custom'])) {
            $html .= '<style id="ga-custom">' . strip_tags($cfg['custom'], '<style>') . '</style>' . "\n";
        }

        // 自定义美化代码：可写 CSS，也可用 <style>/<script> 包裹；只放行这两类标签
        if (!empty($cfg['code'])) {
            $code = strip_tags((string) $cfg['code'], '<style><script>');

            if (stripos($code, '<style') === false && stripos($code, '<script') === false) {
                $code = '<style id="ga-code">' . $code . '</style>';
            }

            $html .= $code . "\n";
        }

        return $html;
    }

    /**
     * 静态资源地址，带 filemtime 版本号防缓存
     *
     * @param string $path
     * @return string
     */
    private static function assetUrl($path)
    {
        $file = __DIR__ . '/' . $path;
        $ver  = @filemtime($file) ?: self::VERSION;

        return rtrim((string) self::options()->pluginUrl, '/') . '/' . self::NAME . '/' . $path . '?v=' . $ver;
    }

    /**
     * 当前启用主题的显示名称
     *
     * 依次尝试主题 index.php 头注释里的 @name、@package，取不到就用目录名。
     * 供控制台「xx主题设置」按钮动态命名。
     *
     * @return string
     */
    private static function themeName()
    {
        if (self::$themeName !== null) {
            return self::$themeName;
        }

        $slug = (string) self::options()->theme;
        $name = '';

        if ($slug !== '' && defined('__TYPECHO_ROOT_DIR__')) {
            $file = __TYPECHO_ROOT_DIR__ . '/usr/themes/' . $slug . '/index.php';

            if (is_readable($file)) {
                $head = (string) @file_get_contents($file, false, null, 0, 4096);

                foreach (array('@name', '@package') as $key) {
                    if (preg_match('/\*[ \t]*' . $key . '[ \t]+(.+)/', $head, $m)) {
                        $name = trim(preg_replace('/\s*\*\/.*$/s', '', $m[1]));
                        if ($name !== '') {
                            break;
                        }
                    }
                }
            }
        }

        self::$themeName = $name !== '' ? $name : ucfirst($slug);

        return self::$themeName;
    }

    /**
     * 从 GitHub 仓库读取最新版本号（读 version.json，带本地缓存）
     *
     * 设置里填了「owner/repo」才会联网；取不到时静默降级，不影响后台速度。
     *
     * @return array{version:string,download:string,notes:string}
     */
    private static function remoteUpdate()
    {
        $empty = array('version' => '', 'download' => '', 'notes' => '');

        if (self::$remote !== null) {
            return self::$remote;
        }

        $cfg  = self::conf();
        $repo = trim((string) $cfg['repo']);

        if ($repo === '' || !preg_match('#^[\w.-]+/[\w.-]+$#', $repo)) {
            self::$remote = $empty;
            return self::$remote;
        }

        $branch = trim((string) $cfg['branch']);
        $branch = $branch === '' ? 'main' : $branch;

        $cacheFile = __DIR__ . '/cache/update.json';
        $now       = time();

        if (is_readable($cacheFile)) {
            $cached = json_decode((string) @file_get_contents($cacheFile), true);

            // 取到了版本号缓存 3 小时；上次没取到只缓存 10 分钟，避免一次网络抖动锁死一整天
            $hit  = is_array($cached) && isset($cached['at']);
            $ttl  = $hit && (string) ($cached['version'] ?? '') !== '' ? 3 * 3600 : 600;

            if ($hit && ($now - (int) $cached['at']) < $ttl) {
                self::$remote = array(
                    'version'  => (string) ($cached['version'] ?? ''),
                    'download' => (string) ($cached['download'] ?? ''),
                    'notes'    => (string) ($cached['notes'] ?? ''),
                );

                return self::$remote;
            }
        }

        // 多源：国内常用 CDN 优先，raw 兜底（raw.githubusercontent.com 在部分网络下会超时）
        $mirrors = array(
            'https://fastly.jsdelivr.net/gh/' . $repo . '@' . $branch . '/version.json',
            'https://raw.githubusercontent.com/' . $repo . '/' . $branch . '/version.json',
            'https://gcore.jsdelivr.net/gh/' . $repo . '@' . $branch . '/version.json',
        );

        $data = null;

        foreach ($mirrors as $url) {
            $body = self::httpGet($url);

            if ($body === '') {
                continue;
            }

            $data = json_decode($body, true);

            if (is_array($data) && !empty($data['version'])) {
                break;
            }

            $data = null;
        }

        if (is_array($data) && !empty($data['version'])) {
            self::$remote = array(
                'version'  => (string) $data['version'],
                'download' => (string) ($data['download'] ?? 'https://github.com/' . $repo),
                'notes'    => (string) ($data['notes'] ?? ''),
            );
        } else {
            self::$remote = $empty;
        }

        // 写缓存（失败也写，避免每次进后台都卡在网络上；30 分钟后再试）
        $dir = dirname($cacheFile);
        if (!is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }
        @file_put_contents($cacheFile, json_encode(array(
            'at'       => $now,
            'version'  => self::$remote['version'],
            'download' => self::$remote['download'],
            'notes'    => self::$remote['notes'],
        ), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));

        return self::$remote;
    }

    /**
     * 极简 GET，5 秒超时，优先 curl
     *
     * @param string $url
     * @return string
     */
    private static function httpGet($url)
    {
        if (function_exists('curl_init')) {
            $ch = curl_init($url);
            curl_setopt_array($ch, array(
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_TIMEOUT        => 4,
                CURLOPT_CONNECTTIMEOUT => 3,
                CURLOPT_SSL_VERIFYPEER => false,
                CURLOPT_USERAGENT      => 'GlassAdmin/' . self::VERSION,
            ));
            $out = curl_exec($ch);
            curl_close($ch);

            return is_string($out) ? $out : '';
        }

        $ctx = @stream_context_create(array('http' => array('timeout' => 3)));

        return (string) @file_get_contents($url, false, $ctx);
    }

    /**
     * @return Options
     */
    private static function options()
    {
        return Options::alloc();
    }

    /**
     * 读取并清洗插件设置
     *
     * @return array
     */
    private static function conf()
    {
        $default = array(
            'accent'    => '#6d5efc',
            'glass'     => 45,
            'blur'      => 22,
            'radius'    => 18,
            'wallpaper' => '',
            'dark'      => 0,
            'mini'      => 0,
            'custom'    => '',
            'code'      => '',
            'qq'        => '2753662571',
            'repo'      => '',
            'branch'    => 'main',
        );

        try {
            $opt = self::options()->plugin(self::NAME);
        } catch (\Exception $e) {
            return $default;
        }

        if (!$opt) {
            return $default;
        }

        foreach ($default as $key => $val) {
            $v = isset($opt->{$key}) ? $opt->{$key} : null;
            if ($v !== null && $v !== '') {
                $default[$key] = $v;
            }
        }

        $default['accent'] = preg_match('/^#[0-9a-fA-F]{3,8}$/', (string) $default['accent'])
            ? (string) $default['accent'] : '#6d5efc';
        $default['glass']  = max(10, min(100, (int) $default['glass']));
        $default['blur']   = max(0, min(40, (int) $default['blur']));
        $default['radius'] = max(6, min(28, (int) $default['radius']));

        return $default;
    }

    /* ------------------------------------------------------------------
     * 插件设置
     * ---------------------------------------------------------------- */

    /**
     * 插件配置面板
     *
     * @param Form $form
     */
    public static function config(Form $form)
    {
        $form->addInput(new Text(
            'accent',
            null,
            '#6d5efc',
            _t('主题色'),
            _t('玻璃菜单高亮、按钮与光晕使用的主色，十六进制色值，例如 #6d5efc。')
        ));

        $form->addInput(new Text(
            'glass',
            null,
            '45',
            _t('玻璃浓度'),
            _t('10-100，数值越小越通透。默认 62。')
        ));

        $form->addInput(new Text(
            'blur',
            null,
            '22',
            _t('背景模糊'),
            _t('0-40 像素，玻璃穿透背景的磨砂强度。默认 22。')
        ));

        $form->addInput(new Text(
            'radius',
            null,
            '18',
            _t('圆角'),
            _t('6-28 像素，菜单与卡片圆角。默认 18。')
        ));

        $form->addInput(new Text(
            'wallpaper',
            null,
            '',
            _t('背景图'),
            _t('可选。填图片地址则作为后台背景，留空使用默认渐变光斑。')
        ));

        $form->addInput(new Select(
            'dark',
            array('0' => _t('浅色（默认）'), '1' => _t('深色')),
            '0',
            _t('默认配色'),
            _t('用户仍可在菜单底部手动切换，选择会记录在浏览器。')
        ));

        $form->addInput(new Select(
            'mini',
            array('0' => _t('展开（默认）'), '1' => _t('收起为图标栏')),
            '0',
            _t('默认菜单形态'),
            _t('收起后鼠标移入自动展开，同样会记录在浏览器。')
        ));

        $form->addInput(new Text(
            'repo',
            null,
            '',
            _t('GitHub 仓库'),
            _t('可选。填「用户名/仓库名」，如 lizhe/GlassAdmin，插件会读取仓库里的 version.json 判断是否有新版本；留空则不联网。')
        ));

        $form->addInput(new Text(
            'branch',
            null,
            'main',
            _t('仓库分支'),
            _t('默认 main，老仓库是 master 时改这里。')
        ));

        $form->addInput(new Text(
            'qq',
            null,
            '2753662571',
            _t('侧边栏头像 QQ 号'),
            _t('填 QQ 号，侧边栏顶部头像会自动取 QQ 头像（q1.qlogo.cn）；留空则显示站点首字。')
        ));

        $form->addInput(new Textarea(
            'code',
            null,
            '',
            _t('自定义美化代码'),
            _t('可写 CSS，也可用 <style>…</style> 或 <script>…</script> 包裹；只放行这两类标签，保存后注入后台所有页面。')
        ));

        $form->addInput(new Textarea(
            'custom',
            null,
            '',
            _t('追加 CSS'),
            _t('在皮肤之后加载，用来做局部微调。')
        ));
    }

    /**
     * 个人用户配置面板
     *
     * @param Form $form
     */
    public static function personalConfig(Form $form)
    {
    }
}
