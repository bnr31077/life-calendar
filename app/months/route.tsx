import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function daysInMonth(y: number, m: number) {
  return new Date(y, m + 1, 0).getDate();
}

// Понедельник = 0 ... Воскресенье = 6
function mondayIndex(date: Date) {
  const d = date.getDay(); // 0=Sun..6=Sat
  return (d + 6) % 7;
}

type Cell = { type: 'empty' | 'past' | 'today' | 'future' };

function dotColor(type: Cell['type']) {
  if (type === 'today') return '#e8734a';
  if (type === 'past') return '#f2f2f2';
  if (type === 'future') return '#3a3a3a';
  return 'transparent';
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const width = parseInt(searchParams.get('width') || '1080', 10);
  const height = parseInt(searchParams.get('height') || '2340', 10);

  const now = new Date();
  const year = now.getFullYear();
  const todayStr = now.toDateString();

  const months = [];
  for (let m = 0; m < 12; m++) {
    const firstDate = new Date(year, m, 1);
    const leading = mondayIndex(firstDate);
    const total = daysInMonth(year, m);
    const cells: Cell[] = [];

    for (let i = 0; i < leading; i++) cells.push({ type: 'empty' });

    for (let d = 1; d <= total; d++) {
      const cellDate = new Date(year, m, d);
      let type: Cell['type'];
      if (cellDate.toDateString() === todayStr) type = 'today';
      else if (cellDate < now) type = 'past';
      else type = 'future';
      cells.push({ type });
    }
    months.push({ name: MONTH_NAMES[m], cells });
  }

  const startOfYear = new Date(year, 0, 1);
  const startOfNextYear = new Date(year + 1, 0, 1);
  const totalYearDays = Math.round((startOfNextYear.getTime() - startOfYear.getTime()) / 86400000);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayOfYear = Math.round((startOfToday.getTime() - startOfYear.getTime()) / 86400000) + 1;
  const daysLeft = totalYearDays - dayOfYear;
  const percent = Math.round((dayOfYear / totalYearDays) * 100);

  const dotSize = Math.max(12, Math.round(width * 0.018));
  const fontMonth = Math.max(20, Math.round(width * 0.032));
  const fontFooter = Math.max(24, Math.round(width * 0.036));
  const pad = Math.round(width * 0.045);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#000000',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: `${pad}px`,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', width: '100%' }}>
          {months.map((mo, idx) => (
            <div
              key={idx}
              style={{
                width: '33.3%',
                display: 'flex',
                flexDirection: 'column',
                marginBottom: `${Math.round(width * 0.045)}px`,
                paddingRight: `${Math.round(width * 0.02)}px`,
              }}
            >
              <div style={{ color: '#6b6b6b', fontSize: fontMonth, marginBottom: 16, display: 'flex' }}>
                {mo.name}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', width: '100%' }}>
                {mo.cells.map((c, ci) => (
                  <div
                    key={ci}
                    style={{
                      width: '14.28%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-start',
                      padding: '4px 0',
                    }}
                  >
                    <div
                      style={{
                        width: dotSize,
                        height: dotSize,
                        borderRadius: dotSize,
                        background: dotColor(c.type),
                        display: 'flex',
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginTop: Math.round(width * 0.03),
            fontSize: fontFooter,
          }}
        >
          <span style={{ color: '#e8734a', fontWeight: 700, display: 'flex' }}>{daysLeft}d left</span>
          <span style={{ color: '#8a8a8a', margin: '0 16px', display: 'flex' }}>·</span>
          <span style={{ color: '#8a8a8a', display: 'flex' }}>{percent}%</span>
        </div>
      </div>
    ),
    {
      width,
      height,
    }
  );
}
