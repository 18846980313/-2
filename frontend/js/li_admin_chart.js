/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台仪表盘 ECharts 图表（分区视频柱状图 + 近 7 天新增视频折线图）
 *       数据全部来自 GET /api/admin/stat/overview
 */
(function () {
  'use strict';

  const li_instances = { li_category: null, li_recent: null };
  let li_resizeTimer = null;

  const LI_TEXT_COLOR = '#9aa0ae';
  const LI_TEXT_MAIN = '#e7e9ee';
  const LI_AXIS_LINE = 'rgba(255, 255, 255, 0.16)';
  const LI_SPLIT_LINE = 'rgba(255, 255, 255, 0.08)';

  // 销毁旧实例后再初始化，避免重复 init 造成内存泄漏
  function li_createChart(li_domId, li_key, li_option) {
    const li_dom = document.getElementById(li_domId);
    if (!li_dom) return;

    if (!window.echarts) {
      console.error('[admin_chart] ECharts 未加载，无法渲染图表');
      li_dom.innerHTML = '<p class="li_form-tip">图表库加载失败，请检查 js/lib/echarts.min.js</p>';
      return;
    }

    if (li_instances[li_key]) {
      li_instances[li_key].dispose();
      li_instances[li_key] = null;
    }

    li_dom.style.height = '280px';
    const li_chart = window.echarts.init(li_dom, null, { renderer: 'canvas' });
    li_chart.setOption(li_option);
    li_instances[li_key] = li_chart;
  }

  // 柱状图：各分区视频数量
  function li_buildCategoryOption(li_stats) {
    const li_names = li_stats.map(function (li_item) { return li_item.name; });
    const li_counts = li_stats.map(function (li_item) { return li_item.count; });

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(24, 26, 34, 0.96)',
        borderColor: 'rgba(255, 255, 255, 0.16)',
        textStyle: { color: LI_TEXT_MAIN }
      },
      grid: { left: 16, right: 24, top: 32, bottom: 8, containLabel: true },
      xAxis: {
        type: 'category',
        data: li_names,
        axisLine: { lineStyle: { color: LI_AXIS_LINE } },
        axisTick: { show: false },
        axisLabel: { color: LI_TEXT_COLOR, interval: 0 }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLine: { show: false },
        axisLabel: { color: LI_TEXT_COLOR },
        splitLine: { lineStyle: { color: LI_SPLIT_LINE } }
      },
      series: [{
        name: '视频数',
        type: 'bar',
        data: li_counts,
        barMaxWidth: 36,
        itemStyle: { color: '#fb7299', borderRadius: [6, 6, 0, 0] },
        label: { show: true, position: 'top', color: LI_TEXT_MAIN }
      }]
    };
  }

  // 折线图：近 7 天新增视频
  function li_buildRecentOption(li_recent) {
    const li_dates = li_recent.map(function (li_item) { return li_item.date.slice(5); });
    const li_counts = li_recent.map(function (li_item) { return li_item.count; });

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(24, 26, 34, 0.96)',
        borderColor: 'rgba(255, 255, 255, 0.16)',
        textStyle: { color: LI_TEXT_MAIN }
      },
      grid: { left: 16, right: 24, top: 32, bottom: 8, containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: li_dates,
        axisLine: { lineStyle: { color: LI_AXIS_LINE } },
        axisTick: { show: false },
        axisLabel: { color: LI_TEXT_COLOR }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLine: { show: false },
        axisLabel: { color: LI_TEXT_COLOR },
        splitLine: { lineStyle: { color: LI_SPLIT_LINE } }
      },
      series: [{
        name: '新增视频',
        type: 'line',
        data: li_counts,
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: { width: 3, color: '#00aeec' },
        itemStyle: { color: '#00aeec', borderColor: '#ffffff', borderWidth: 1 },
        areaStyle: { color: 'rgba(0, 174, 236, 0.18)' }
      }]
    };
  }

  window.li_adminChart = {
    // 使用统计接口返回值重绘两张图
    li_renderAll: function (li_data) {
      const li_safe = li_data || {};
      const li_categoryStats = Array.isArray(li_safe.categoryStats) ? li_safe.categoryStats : [];
      const li_recent7 = Array.isArray(li_safe.recent7) ? li_safe.recent7 : [];

      console.log('[admin_chart] 渲染图表数据：', li_categoryStats, li_recent7);
      li_createChart('li_chartCategory', 'li_category', li_buildCategoryOption(li_categoryStats));
      li_createChart('li_chartRecent', 'li_recent', li_buildRecentOption(li_recent7));
    },

    // 窗口尺寸变化时重算图表尺寸
    li_resizeAll: function () {
      Object.keys(li_instances).forEach(function (li_key) {
        if (li_instances[li_key]) li_instances[li_key].resize();
      });
    },

    li_disposeAll: function () {
      Object.keys(li_instances).forEach(function (li_key) {
        if (li_instances[li_key]) {
          li_instances[li_key].dispose();
          li_instances[li_key] = null;
        }
      });
    }
  };

  window.addEventListener('resize', function () {
    if (li_resizeTimer) clearTimeout(li_resizeTimer);
    li_resizeTimer = setTimeout(function () {
      window.li_adminChart.li_resizeAll();
    }, 120);
  });
})();
