import React, { useState } from "react";
import { Avatar, IconButton, Stack, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import PersonIcon from "@mui/icons-material/Person";
import DeleteIcon from "@mui/icons-material/Delete";
import LogoutIcon from "@mui/icons-material/Logout";
import CoraImg from "../assets/Cora.png";
import CoraTitle from "../assets/CoraTitle.png";
import HeartIcon from "../icons/RedHeartIcon";
import "../styles/Account.css";

export default function EditAccount(): React.ReactElement {
  const [name, setName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [email, setEmail] = useState<string>("");

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ\s]*$/;

    if (nameRegex.test(value)) {
      setName(value);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    const numbersOnly = value.replace(/\D/g, "");

    let formattedPhone = numbersOnly;
    if (numbersOnly.length >= 2) {
      formattedPhone = `(${numbersOnly.slice(0, 2)})`;
      if (numbersOnly.length > 2) {
        formattedPhone += ` ${numbersOnly.slice(2, 7)}`;
        if (numbersOnly.length > 7) {
          formattedPhone += `-${numbersOnly.slice(7, 11)}`;
        }
      }
    }

    if (numbersOnly.length <= 11) {
      setPhone(formattedPhone);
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
                    type="text"
                    placeholder="(DDD) + Número"
                    value={phone}
                    onChange={handlePhoneChange}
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
                <IconButton className="action-button">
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
