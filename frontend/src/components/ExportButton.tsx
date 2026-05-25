import type { ScoreResult, DeficiencyReport } from '../types';

interface ExportButtonProps {
  /** 评分结果 */
  scoreResult: ScoreResult;
  /** 备战不足报告 */
  deficiencyReport: DeficiencyReport;
  /** 场景名称 */
  scenarioName: string;
}

/**
 * 导出按钮组件
 * 支持打印和导出PDF
 */
export function ExportButton({ scoreResult, deficiencyReport, scenarioName }: ExportButtonProps) {
  // 生成可打印的HTML内容
  const generatePrintableHTML = (): string => {
    const itemsHTML = deficiencyReport.deficiencyItems
      .map(
        (item) => `
        <tr>
          <td>${item.ruleName}</td>
          <td>${item.missedItem.name}</td>
          <td>优先级 ${item.priority}</td>
          <td>${item.recommendedAction}</td>
        </tr>
      `
      )
      .join('');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>飞检备战演练报告 - ${scenarioName}</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
              color: #333;
            }
            h1 { color: #1a1a2e; border-bottom: 2px solid #667eea; padding-bottom: 12px; }
            .summary {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 16px;
              margin: 24px 0;
            }
            .summary-card {
              background: #f5f5f5;
              padding: 16px;
              border-radius: 8px;
              text-align: center;
            }
            .summary-card .value { font-size: 32px; font-weight: bold; color: #667eea; }
            .summary-card .label { font-size: 12px; color: #666; }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 24px 0;
            }
            th, td {
              border: 1px solid #ddd;
              padding: 12px;
              text-align: left;
            }
            th { background: #667eea; color: white; }
            tr:nth-child(even) { background: #f9f9f9; }
            .footer {
              margin-top: 40px;
              text-align: center;
              font-size: 12px;
              color: #999;
            }
            @media print {
              body { padding: 20px; }
            }
          </style>
        </head>
        <body>
          <h1>飞检备战演练报告</h1>
          <p><strong>场景：</strong>${scenarioName}</p>
          <p><strong>生成时间：</strong>${new Date().toLocaleString('zh-CN')}</p>

          <div class="summary">
            <div class="summary-card">
              <div class="value">${scoreResult.totalScore}</div>
              <div class="label">综合得分</div>
            </div>
            <div class="summary-card">
              <div class="value">${scoreResult.completenessScore}</div>
              <div class="label">完整度</div>
            </div>
            <div class="summary-card">
              <div class="value">${scoreResult.timelinessScore}</div>
              <div class="label">时效性</div>
            </div>
          </div>

          <h2>备战不足清单</h2>
          <table>
            <thead>
              <tr>
                <th>规则名称</th>
                <th>遗漏项</th>
                <th>优先级</th>
                <th>建议行动</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHTML}
            </tbody>
          </table>

          <h2>总体建议</h2>
          <p>${deficiencyReport.overallRecommendation}</p>

          <div class="footer">
            本报告仅作为演练参考，不作为正式医保审核依据
          </div>
        </body>
      </html>
    `;
  };

  // 处理打印
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(generatePrintableHTML());
      printWindow.document.close();
      printWindow.onload = () => {
        printWindow.print();
      };
    }
  };

  // 处理导出HTML
  const handleExportHTML = () => {
    const html = generatePrintableHTML();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `飞检备战报告_${scenarioName}_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{
      display: 'flex',
      gap: '12px',
    }}>
      <button
        onClick={handlePrint}
        style={{
          padding: '12px 24px',
          fontSize: '14px',
          fontWeight: 600,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(102,126,234,0.3)',
          transition: 'all 0.2s',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 6px 16px rgba(102,126,234,0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(102,126,234,0.3)';
        }}
      >
        🖨️ 打印报告
      </button>
      <button
        onClick={handleExportHTML}
        style={{
          padding: '12px 24px',
          fontSize: '14px',
          fontWeight: 600,
          background: '#fff',
          color: '#667eea',
          border: '2px solid #667eea',
          borderRadius: '8px',
          cursor: 'pointer',
          transition: 'all 0.2s',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#667eea';
          e.currentTarget.style.color = '#fff';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = '#fff';
          e.currentTarget.style.color = '#667eea';
        }}
      >
        📥 导出HTML
      </button>
    </div>
  );
}

export default ExportButton;