import React, { useState, useEffect } from 'react';
import styles from '../styles/Account.module.css';
import { useNavigate } from 'react-router-dom';
import userService from '../services/userService';
import authService from '../services/authService';
import defaultAvatar from '../assets/Cora.png';

const Account: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', avatarUrl: '' });
  const [errors, setErrors] = useState<{ [k:string]: string }>({});
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await userService.getProfile().catch(() => null);
        if (data) {
          setForm({
            name: data?.name || data?.userName || '',
            phone: data?.phone || data?.telephone || '',
            email: data?.email || '',
            avatarUrl: data?.avatarUrl || data?.profile_picture || '',
          });
        }
      } catch (err) {
        console.error('Erro ao obter perfil', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const validate = () => {
    const e: { [k:string]: string } = {};
    if (!form.name.trim()) e.name = 'Nome é obrigatório';
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(form.email)) e.email = 'Email inválido';
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (phoneDigits.length < 8) e.phone = 'Telefone inválido';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      setLoading(true);
      await userService.updateProfile({ name: form.name, phone: form.phone, email: form.email });
      setSuccessMsg('Dados salvos com sucesso');
      setEditing(false);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: unknown) {
  const message = typeof err === 'object' && err !== null && 'message' in err ? (err as { message?: string }).message : 'Erro ao salvar';
      setErrors({ form: String(message) });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      await userService.deleteAccount();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      authService.logout();
      navigate('/login');
    }
  };

  return (
    <div className={styles.accountPage}>
      <div className={styles.headerRow}>
        <div className="headerText">
          <h1>Conta</h1>
          <p>Edite seus dados de responsável</p>
        </div>
      </div>

      <div className={styles.container}>
        <div className={styles.leftDecor} aria-hidden>
          {/* decorative area kept intentionally blank; project has global decorations */}
        </div>

        <div className={styles.formCard}>
          <div className={styles.avatarWrap}>
            <div className={styles.avatarCircle}>
              <img src={form.avatarUrl || defaultAvatar} alt="avatar" style={{width:'100%',height:'100%',borderRadius:'50%'}} />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Nome completo</label>
            <input className={styles.input} disabled={!editing} value={form.name} onChange={e=>setForm({...form, name:e.target.value})} />
            {errors.name && <div className={styles.error}>{errors.name}</div>}
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Telefone</label>
            <input className={styles.input} disabled={!editing} value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} />
            {errors.phone && <div className={styles.error}>{errors.phone}</div>}
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input className={styles.input} disabled={!editing} value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
            {errors.email && <div className={styles.error}>{errors.email}</div>}
          </div>

          {errors.form && <div className={styles.error}>{errors.form}</div>}
          {successMsg && <div className={styles.success}>{successMsg}</div>}

          <div style={{display:'flex',justifyContent:'center',gap:12, marginTop:12}}>
            {!editing ? (
              <button className="publishBtn" onClick={()=>setEditing(true)}>Editar Informações</button>
            ) : (
              <>
                <button className="publishBtn" onClick={handleSave} disabled={loading}>Salvar</button>
                <button className="publishBtn" onClick={()=>{ setEditing(false); setErrors({}); }}>Cancelar</button>
              </>
            )}
          </div>

          <div className={styles.actionsRow}>
            <button className={styles.actionBtn} onClick={()=>navigate('/children')}>
              <div className={styles.actionIcon}>👥</div>
              <div className={styles.actionLabel}>Editar Filhos</div>
            </button>

            <button className={styles.actionBtn} onClick={()=>setShowDeleteModal(true)}>
              <div className={styles.actionIcon}>🗑️</div>
              <div className={styles.actionLabel}>Excluir Conta</div>
            </button>

            <button className={styles.actionBtn} onClick={handleLogout}>
              <div className={styles.actionIcon}>↩️</div>
              <div className={styles.actionLabel}>Sair</div>
            </button>
          </div>
        </div>
      </div>

      {showDeleteModal && (
        <div className={styles.modalOverlay} role="dialog" aria-modal>
          <div className={styles.modalCard}>
            <h3>Excluir Conta</h3>
            <p>Deseja deletar sua conta?</p>
            <div className={styles.modalButtons}>
              <button className={`${styles.btn} ${styles.btnCancel}`} onClick={()=>setShowDeleteModal(false)}>Cancelar</button>
              <button className={`${styles.btn} ${styles.btnConfirm}`} onClick={handleDelete}>Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Account;
