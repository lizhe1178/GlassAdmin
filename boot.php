<?php
/**
 * GlassAdmin 免启用引导（可选）
 *
 * 作用：不经过后台「插件 → 启用」这一步，直接给 Typecho 后台挂上皮肤钩子。
 * 用法：在站点根目录 config.inc.php 的最后一行，加上
 *
 *     require_once __TYPECHO_ROOT_DIR__ . '/usr/plugins/GlassAdmin/boot.php';
 *
 * 注意：
 * 1. 这行要放在 config.inc.php 最末尾（在 \Widget\Init::alloc(); 之后）。
 * 2. 插件「启用」与这个 boot.php 两种方式二选一，不要同时用。
 * 3. 删掉 config.inc.php 里那一行，后台立刻回到原生样式，无残留。
 *
 * @package GlassAdmin
 * @version 1.0.0
 */

if (!defined('__TYPECHO_ROOT_DIR__')) {
    exit;
}

require_once __DIR__ . '/Plugin.php';

$gaClass = '\TypechoPlugin\GlassAdmin\Plugin';

/** 插件列表里已经启用过就不再重复挂载 */
$gaAlready = false;
if (method_exists('\Typecho\Plugin', 'exists')) {
    $gaAlready = (bool) \Typecho\Plugin::exists('GlassAdmin');
}

if (!$gaAlready) {
    \Typecho\Plugin::factory('admin/header.php')->header = $gaClass . '::hookHeader';
    \Typecho\Plugin::factory('admin/footer.php')->begin = $gaClass . '::hookFooterBegin';
}
