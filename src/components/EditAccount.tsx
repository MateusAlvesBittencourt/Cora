import React, { useState } from "react";
import { Avatar, IconButton, Stack, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { useNavigate } from "react-router-dom";
import PersonIcon from "@mui/icons-material/Person";
import DeleteIcon from "@mui/icons-material/Delete";
import LogoutIcon from "@mui/icons-material/Logout";
import CoraImg from "../assets/Cora.png";
import CoraTitle from "../assets/CoraTitle.png";
import HeartIcon from "../icons/RedHeartIcon";
import "../styles/Account.css";

export default function EditAccount(): React.ReactElement {
  const navigate = useNavigate();
  const [name, setName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const phoneInputRef = React.useRef<HTMLInputElement>(null);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const nameRegex = /^[a-zA-ZÀ-ÿ\u00C0-\u017F\s'.-]*$/;

    if (nameRegex.test(value)) {
      setName(value);
    }
  };

  const applyPhoneMask = (value: string): string => {
    const numbersOnly = value.replace(/\D/g, "");
    const limitedNumbers = numbersOnly.substring(0, 11);

    let masked = "";
    const length = limitedNumbers.length;

    for (let i = 0; i < length; i++) {
      if (i === 0) {
        masked += "(";
      }
      masked += limitedNumbers[i];

      if (i === 1 && length > 2) {
        masked += ") ";
      }
      if (i === 6 && length > 7) {
        masked += "-";
      }
    }

    return masked;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const formattedPhone = applyPhoneMask(value);
    setPhone(formattedPhone);
  };

  const handlePhoneKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      const currentValue = phone;
      const numbersOnly = currentValue.replace(/\D/g, "");
      const input = e.currentTarget;
      const cursorPos = input.selectionStart || 0;

      if (numbersOnly.length === 2 && cursorPos >= 2) {
        e.preventDefault();
        const firstDigit = numbersOnly[0];
        setPhone(`(${firstDigit}`);
        setTimeout(() => {
          if (phoneInputRef.current) {
            phoneInputRef.current.setSelectionRange(2, 2);
          }
        }, 0);
      } else if (numbersOnly.length === 1) {
        e.preventDefault();
        setPhone("");
      }
    }
  };

  return (
    <div className="profile-screen">
      <div className="profile-card">
        <div className="blue-ring" />

        <div className="heart-decoration">
          <HeartIcon color="#DF3841" width="120px" height="120px" />
        </div>

        <div className="profile-layout">
          <aside className="profile-aside">
            <div className="cora-title-container">
              <img src={CoraTitle} alt="CORA" className="cora-title" />
            </div>
            <div className="cora-image-container">
              <img src={CoraImg} alt="Personagem Cora" className="cora-image" />
            </div>
          </aside>

          <div className="profile-content">
            <div className="avatar-wrapper">
              <Avatar
                className="avatar-circle"
                sx={{ width: 128, height: 128 }}
              />
            </div>

            <div className="fields-fixed">
              <div className="form-field">
                <label className="field-label">Nome</label>
                <div className="input-shell">
                  <input
                    type="text"
                    placeholder="Fulano"
                    value={name}
                    onChange={handleNameChange}
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="field-label">Telefone</label>
                <div className="input-shell">
                  <input
                    ref={phoneInputRef}
                    type="text"
                    placeholder="(DDD) + Número"
                    value={phone}
                    onChange={handlePhoneChange}
                    onKeyDown={handlePhoneKeyDown}
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="field-label">Email</label>
                <div className="input-shell">
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <Stack direction="row" spacing={4} className="action-buttons">
              <div className="action-button-group">
                <IconButton className="action-button">
                  <EditIcon />
                </IconButton>
                <Typography
                  variant="caption"
                  className="action-button-label"
                  sx={{ fontSize: "1.2rem" }}
                >
                  Editar
                  <br />
                  Informações
                </Typography>
              </div>

              <div className="action-button-group">
                <IconButton
                  className="action-button"
                  onClick={() => navigate("/edit-children")}
                >
                <PersonIcon />
                </IconButton>
                <Typography
                  variant="caption"
                  className="action-button-label"
                  sx={{ fontSize: "1.2rem" }}
                >
                  Editar
                  <br />
                  Filhos
                </Typography>
              </div>


              <div className="action-button-group">
                <IconButton className="action-button">
                  <DeleteIcon />
                </IconButton>
                <Typography
                  variant="caption"
                  className="action-button-label"
                  sx={{ fontSize: "1.2rem" }}
                >
                  Excluir
                  <br />
                  Conta
                </Typography>
              </div>

              <div className="action-button-group">
                <IconButton className="action-button">
                  <LogoutIcon />
                </IconButton>
                <Typography
                  variant="caption"
                  className="action-button-label"
                  sx={{ fontSize: "1.2rem" }}
                >
                  Sair
                </Typography>
              </div>
            </Stack>
          </div>
        </div>
      </div>
    </div>
  );
}
