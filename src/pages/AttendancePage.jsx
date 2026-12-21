import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { Camera, Clock3, ShieldCheck, RefreshCw, ScanFace, UserCheck } from 'lucide-react';
import { useAppAuth } from '../auth/useAppAuth';
import { getMyAttendance, getTeamAttendance, startAttendance, completeAttendance, approveAttendanceFace, revokeAttendanceFace, removeMyAttendanceFace } from '../services/api';
import './attendance.css';

const FaceCapture = lazy(() => import('../components/AttendanceFaceCapture'));
const labels = { ENTRY: 'Entrada', BREAK_START: 'Saída para intervalo', BREAK_END: 'Retorno do intervalo', EXIT: 'Saída' };
const statusLabels = { PENDING: 'Aguardando conferência', APPROVED: 'Cadastro aprovado', REVOKED: 'Cadastro removido' };
const date = value => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'America/Sao_Paulo' }).format(new Date(value));

export default function AttendancePage() {
  const { getToken } = useAuth();
  const { appUser } = useAppAuth();
  const [data, setData] = useState(null);
  const [team, setTeam] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [kind, setKind] = useState('ENTRY');
  const [capture, setCapture] = useState(null);
  const [checked, setChecked] = useState({});
  const isAdmin = appUser?.role === 'ADMIN';

  const load = useCallback(async () => {
    const mine = await getMyAttendance(getToken);
    setData(mine);
    if (isAdmin) setTeam(await getTeamAttendance(getToken));
  }, [getToken, isAdmin]);

  useEffect(() => { load().catch(e => setError(e.message)); }, [load]);

  async function perform(action) {
    if (busy) return;
    setBusy(true); setError(''); setMessage('');
    try { await action(); await load(); }
    catch (e) { setError(e.message || 'Não foi possível concluir.'); }
    finally { setBusy(false); }
  }

  async function begin(purpose) {
    await perform(async () => {
      const challenge = await startAttendance({ purpose, kind, acknowledged }, getToken);
      setCapture({ ...challenge, purpose });
    });
  }

  async function finish() {
    if (!capture) return;
    const current = capture;
    setCapture(null);
    await perform(async () => {
      const result = await completeAttendance(current.challengeId, getToken);
      setMessage(result.punch ? `${labels[result.punch.kind]} registrada em ${date(result.punch.recordedAt)}. Comprovante: ${result.punch.id}` : 'Cadastro facial recebido. Aguarde a conferência de identidade por outro administrador.');
    });
  }

  return <main className="attendance-page">
    <header className="attendance-heading"><div><span className="attendance-eyebrow">EQUIPE · PONTO FACIAL</span><h1>Sua jornada, com identidade.</h1><p>Cadastre seu rosto e acompanhe suas marcações em um só lugar.</p></div><div className="attendance-badge"><ShieldCheck size={18} /> Piloto operacional</div></header>
    {error && <p className="attendance-alert attendance-error" role="alert">{error}</p>}
    {message && <p className="attendance-alert attendance-success" role="status">{message}</p>}
    {!data && !error && <p role="status">Carregando seu ponto…</p>}
    {data && !data.enabled && <section className="attendance-card attendance-setup"><div className="attendance-symbol"><ScanFace size={40} /></div><h2>Estamos preparando o ponto facial</h2><p>A captura e as marcações estão desativadas. A liberação depende da conexão do serviço de reconhecimento facial, publicação do aviso de privacidade e validação com a equipe.</p><p>Nenhuma foto ou marcação foi coletada nesta tela.</p>{data.canRemoveFace && <button className="attendance-text-button" disabled={busy} onClick={() => { if (window.confirm('Remover seu cadastro facial anterior? As marcações serão preservadas.')) perform(() => removeMyAttendanceFace(getToken)); }}>Remover meu cadastro facial anterior</button>}</section>}
    {data?.enabled && <>
      <div className="attendance-grid"><section className="attendance-card"><div className="attendance-card-heading"><Camera /><h2>Reconhecimento facial</h2></div><p className="attendance-profile-status">{statusLabels[data.profile?.status] || 'Cadastre seu rosto para começar'}</p>
        <p>A câmera realiza uma prova de presença. A comparação com seu cadastro é feita no servidor. O horário da marcação é confirmado pelo sistema.</p>
        <label className="attendance-ack"><input type="checkbox" checked={acknowledged} onChange={e => setAcknowledged(e.target.checked)} /> <span>Li o <a href={data.noticeUrl} target="_blank" rel="noreferrer">aviso de privacidade sobre biometria</a> ({data.noticeVersion}).</span></label>
        {data.profile?.status === 'APPROVED' ? <><label className="attendance-label">O que deseja registrar?<select value={kind} onChange={e => setKind(e.target.value)}>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><button className="attendance-primary" disabled={busy || !acknowledged || !!capture} onClick={() => begin('PUNCH')}><ScanFace size={19} /> Confirmar rosto e registrar</button></> : data.profile?.status === 'PENDING' ? <p className="attendance-alert">O administrador precisa conferir sua identidade antes da primeira marcação.</p> : <button className="attendance-primary" disabled={busy || !acknowledged || !!capture} onClick={() => begin('ENROLL')}><Camera size={19} /> Cadastrar meu rosto</button>}
        {data.profile && data.profile.status !== 'REVOKED' && <button className="attendance-text-button" disabled={busy} onClick={() => { if (window.confirm('Bloquear o uso e remover seu cadastro facial? As marcações anteriores serão preservadas.')) perform(() => removeMyAttendanceFace(getToken)); }}>Remover meu cadastro facial</button>}
      </section><section className="attendance-card"><div className="attendance-card-heading"><Clock3 /><h2>Minhas marcações</h2><button className="attendance-icon-button" aria-label="Atualizar marcações" onClick={() => perform(async () => {})} disabled={busy}><RefreshCw size={18} /></button></div><p>Horário de Brasília · últimos 100 registros</p><Punches punches={data.punches} /></section></div>
      {capture && <section className="attendance-card" aria-label="Verificação pela câmera"><h2>{capture.purpose === 'ENROLL' ? 'Cadastre seu rosto' : 'Confirme sua presença'}</h2><Suspense fallback={<p>Preparando a câmera…</p>}><FaceCapture challenge={capture} onComplete={finish} onCancel={() => setCapture(null)} onError={() => { setCapture(null); setError('A captura não foi concluída. Nenhum ponto foi registrado. Inicie uma nova verificação.'); }} /></Suspense></section>}
      {isAdmin && team?.enabled && <section className="attendance-card"><div className="attendance-card-heading"><UserCheck /><h2>Conferência da equipe</h2></div><p>Confira a identidade do funcionário presencialmente antes de aprovar. O cadastro não substitui a conferência de identidade.</p><div className="attendance-profiles">{team.profiles.map(profile => <article key={profile.userId}><div><strong>{profile.user.name || profile.user.email}</strong><p>{statusLabels[profile.status]}</p></div>{profile.status === 'PENDING' && profile.userId !== appUser.id && <><label className="attendance-ack"><input type="checkbox" checked={!!checked[profile.userId]} onChange={e => setChecked({ ...checked, [profile.userId]: e.target.checked })} /> Conferi a identidade deste funcionário.</label><button className="attendance-primary" disabled={busy || !checked[profile.userId]} onClick={() => perform(() => approveAttendanceFace(profile.userId, getToken))}>Aprovar cadastro</button></>}{profile.status !== 'REVOKED' && <button className="attendance-text-button" disabled={busy} onClick={() => { if (window.confirm('Revogar e remover este cadastro facial?')) perform(() => revokeAttendanceFace(profile.userId, getToken)); }}>Revogar cadastro</button>}</article>)}</div><h3>Últimas marcações da equipe</h3><Punches punches={team.punches} showUser /></section>}
    </>}
    <p className="attendance-footnote">Módulo piloto de controle operacional. A utilização como registro oficial de jornada depende da adequação trabalhista e da validação do responsável pela empresa.</p>
  </main>;
}

function Punches({ punches, showUser = false }) {
  if (!punches?.length) return <div className="attendance-empty"><Clock3 size={30} /><p>Nenhuma marcação registrada.</p></div>;
  return <ul className="attendance-punches">{punches.map(punch => <li key={punch.id}><div><strong>{labels[punch.kind]}</strong>{showUser && <span>{punch.user?.name || punch.user?.email}</span>}<small>Comprovante {punch.id}</small></div><time dateTime={punch.recordedAt}>{date(punch.recordedAt)}</time></li>)}</ul>;
}
