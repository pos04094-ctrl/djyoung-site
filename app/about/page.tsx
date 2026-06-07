export default function AboutPage() {
  const history = [
    { date: '1980', content: '민주연합청년동지회(연청) 창립', sub: '1987년 재창립' },
    { date: '1997', content: '새시대새정치연합청년회(연청) 개명' },
    { date: '2026', content: '김대중재단 청년위원회', sub: '연청 계승 원년' },
    { date: '2026.01.07', content: '"청년세대가 바라보는 김대중 정신과 풀뿌리 지방자치 토론회" 성료' },
    { date: '2026.04.06', content: '김상욱 울산광역시장 후보 정책전달식 성료' },
    { date: '2026.04.06', content: '김경수 경상남도지사 후보 정책전달식 성료' },
    { date: '2026.04.11', content: '우상호 강원특별자치도지사 정책전달식 성료' },
    { date: '2026.04.15', content: '추미애 경기도지사 후보 정책전달식 성료' },
    { date: '2026.04.27', content: '허태정 대전광역시장 후보 정책전달식 성료' },
    { date: '2026.05.02', content: '조상호 세종특별자치시장 후보 정책전달식 성료' },
    { date: '2026.05.09', content: '민형배 전남광주통합특별시장 후보 정책전달식 성료' },
    { date: '2026.05.10', content: '박수현 충청남도지사 후보 정책전달식 성료' },
  ]

  return (
    <div>
      {/* 히어로 */}
      <div className="bg-gradient-to-br from-[#0D47A1] via-[#1565C0] to-[#1E88E5] text-white py-16 px-5 text-center">
        <div className="bg-white/90 rounded-xl px-6 py-3 inline-block mb-6">
          <img src="/logo.png" alt="김대중재단 청년위원회" className="h-14 w-auto object-contain mx-auto" />
        </div>
        <h1 className="text-2xl font-bold mb-3">김대중재단 청년위원회</h1>
        <p className="text-white/80 text-sm leading-relaxed max-w-md mx-auto">
          김대중 전 대통령의 민주주의·평화·인권 정신을 계승하여<br />
          청년들의 목소리를 정책으로 이어갑니다.
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-5 py-10 space-y-5">
        {/* 소개 */}
        <div className="bg-white rounded-xl border border-blue-100 shadow-sm p-7">
          <h2 className="text-sm font-bold text-[#1565C0] mb-4 flex items-center gap-2 pb-3 border-b border-blue-50">
            <span className="w-1 h-4 bg-[#1565C0] rounded"></span>소개
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
{`김대중재단 청년위원회는 故 김대중 전 대통령의 민주주의, 평화, 인권, 서민 경제의 정신을 계승하고 발전시키기 위해 설립된 청년 조직입니다.

청년위원회는 전국 각지의 청년 정책위원들이 직접 지역을 방문하여 현장의 목소리를 수렴하고, 이를 정책 제안으로 구체화하는 정책전달식 활동을 중심으로 운영됩니다.

본 아카이브는 2026년 4월부터 6월까지 진행된 정책전달식 및 주요 활동 기록을 보존하기 위해 제작되었습니다.`}
          </p>
        </div>

        {/* 단체 연혁 */}
        <div className="bg-white rounded-xl border border-blue-100 shadow-sm p-7">
          <h2 className="text-sm font-bold text-[#1565C0] mb-5 flex items-center gap-2 pb-3 border-b border-blue-50">
            <span className="w-1 h-4 bg-[#1565C0] rounded"></span>단체 연혁
          </h2>
          <div className="space-y-0">
            {history.map((h, i) => (
              <div key={i} className={`flex gap-4 py-3.5 ${i !== history.length-1 ? 'border-b border-slate-100' : ''}`}>
                <div className="flex-shrink-0 min-w-[90px]">
                  <span className="inline-block bg-blue-50 text-[#1565C0] text-xs font-semibold px-3 py-1 rounded-full">
                    {h.date}
                  </span>
                </div>
                <div className="text-sm text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-800">{h.content}</span>
                  {h.sub && <><br /><span className="text-slate-400 text-xs">{h.sub}</span></>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
