import ReactECharts from 'echarts-for-react';

const RatingDistributionChart = ({ ratingSummary }) => {
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: ['1★', '2★', '3★', '4★', '5★'],
      axisLine: {
        lineStyle: { color: '#d1d5db' }, // gray-300
      },
      axisLabel: {
        color: '#374151', // gray-700
      },
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLine: {
        lineStyle: { color: '#d1d5db' },
      },
      splitLine: {
        lineStyle: { color: '#e5e7eb' }, // gray-200
      },
      axisLabel: {
        color: '#374151',
      },
    },
    series: [
      {
        name: 'Số lượt đánh giá',
        type: 'bar',
        barWidth: '50%',
        data: [
          ratingSummary?.[1] || 0,
          ratingSummary?.[2] || 0,
          ratingSummary?.[3] || 0,
          ratingSummary?.[4] || 0,
          ratingSummary?.[5] || 0,
        ],
        itemStyle: {
          color: '#f97316', // 🔥 orange-500
          borderRadius: [6, 6, 0, 0],
        },
        emphasis: {
          itemStyle: {
            color: '#ea580c', // orange-600 (hover)
          },
        },
      },
    ],
  };

  return (
    <ReactECharts option={option} style={{ height: 220, width: '100%' }} />
  );
};

export default RatingDistributionChart;
