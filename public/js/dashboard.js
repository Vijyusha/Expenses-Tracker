// ============================================================
//  Runs in the BROWSER. The server (dashboard.ejs) embedded the
//  aggregation results as window.DASHBOARD_DATA — we just draw.
// ============================================================
(function () {
  const data = window.DASHBOARD_DATA
  if (!data || typeof Chart === 'undefined') return

  const INK = '#1B2A41'
  const EMERALD = '#0E9F6E'
  const ROSE = '#D64550'
  const AMBER = '#F5A524'
  const PALETTE = [ROSE, AMBER, INK, EMERALD, '#7A6FF0', '#4FB3D9', '#B58DB6', '#8A8577']

  const rupees = v => '₹' + Number(v).toLocaleString('en-IN')

  Chart.defaults.font.family = "'Inter', system-ui, sans-serif"

  // ── 1. Budget doughnut: spent vs remaining ──────
  const budgetCanvas = document.getElementById('budgetChart')
  if (budgetCanvas && data.budget > 0) {
    const over = data.spent > data.budget
    new Chart(budgetCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Spent', 'Remaining'],
        datasets: [
          {
            data: [Math.min(data.spent, data.budget), data.remaining],
            backgroundColor: [over ? ROSE : AMBER, '#EDE9E1'],
            borderWidth: 0
          }
        ]
      },
      options: {
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: ctx => ctx.label + ': ' + rupees(ctx.parsed) }
          }
        }
      }
    })
  }

  // ── 2. Monthly bar: income vs expense ───────────
  const monthCanvas = document.getElementById('monthChart')
  if (monthCanvas && data.months.length) {
    new Chart(monthCanvas, {
      type: 'bar',
      data: {
        labels: data.months,
        datasets: [
          {
            label: 'Income',
            data: data.incomeSeries,
            backgroundColor: EMERALD,
            borderRadius: 4
          },
          {
            label: 'Expense',
            data: data.expenseSeries,
            backgroundColor: ROSE,
            borderRadius: 4
          }
        ]
      },
      options: {
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: { callback: v => rupees(v) },
            grid: { color: '#EFEBE3' }
          },
          x: { grid: { display: false } }
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: ctx => ctx.dataset.label + ': ' + rupees(ctx.parsed.y)
            }
          }
        }
      }
    })
  }

  // ── 3. Category doughnut ────────────────────────
  const catCanvas = document.getElementById('categoryChart')
  if (catCanvas && data.byCategory.length) {
    new Chart(catCanvas, {
      type: 'doughnut',
      data: {
        labels: data.byCategory.map(c => c.icon + ' ' + c.name),
        datasets: [
          {
            data: data.byCategory.map(c => c.total),
            backgroundColor: data.byCategory.map(
              (c, i) => PALETTE[i % PALETTE.length]
            ),
            borderWidth: 0
          }
        ]
      },
      options: {
        maintainAspectRatio: false,
        cutout: '55%',
        plugins: {
          legend: { position: 'right' },
          tooltip: {
            callbacks: { label: ctx => ctx.label + ': ' + rupees(ctx.parsed) }
          }
        }
      }
    })
  }
})()
