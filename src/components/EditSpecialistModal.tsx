import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import styles from "../styles/EditSpecialistModal.module.css";
import type { Specialist } from "../types/specialist";

interface Props {
  specialist: Specialist | null;
  onClose: () => void;
  onSave: (updated: Specialist) => Promise<void> | void;
}

const EditSpecialistModal: React.FC<Props> = ({ specialist, onClose, onSave }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [form, setForm] = useState<Specialist | null>(specialist);
  const [saving, setSaving] = useState(false);

  useEffect(() => setForm(specialist), [specialist]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  if (!specialist) return null;

  type Field = "name" | "email" | "profile_picture" | "specialty" | "description" | "council_number";

  const handleChange = (field: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!form) return;
    const value = e.target.value;
    if (field === "name" || field === "email" || field === "profile_picture") {
      setForm({ ...form, [field]: value } as Specialist);
      return;
    }
    setForm({ ...form, specialist_profile: { ...form.specialist_profile, [field]: value } });
  };

  const handleSave = async () => {
    if (!form) return;
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  return ReactDOM.createPortal(
    <div className={styles.overlay}>
      <div className={styles.modal} ref={ref} role="dialog" aria-modal="true">
        <h2>Editar especialista</h2>
        <label>
          Nome
          <input value={form?.name || ""} onChange={handleChange("name")} />
        </label>
        <label>
          Especialidade
          <input value={form?.specialist_profile.specialty || ""} onChange={handleChange("specialty")} />
        </label>
        <label>
          Número do Conselho
          <input value={form?.specialist_profile.council_number || ""} onChange={handleChange("council_number")} />
        </label>
        <label>
          Mini biografia
          <textarea value={form?.specialist_profile.description || ""} onChange={handleChange("description")} />
        </label>

        <div className={styles.actions}>
          <button onClick={onClose} disabled={saving} className={styles.cancel}>Cancelar</button>
          <button onClick={handleSave} disabled={saving} className={styles.save}>{saving ? 'Salvando...' : 'Salvar'}</button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default EditSpecialistModal;
