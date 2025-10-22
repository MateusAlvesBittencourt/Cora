import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import CoraLogoIcon from "../icons/CoraLogoIcon";
import CircleIcon from "../icons/CircleIcon";
import FatCircleIcon from "../icons/FatCircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import authService from "../services/authService";
import "../styles/Login.css";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberPassword, setRememberPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [error, setError] = useState("");

  // Reset automático apenas ao inicializar a aplicação (desenvolvimento)
  useEffect(() => {
    if (import.meta.env.DEV) {
      // Verificar se é um reload/restart da aplicação
      const isAppRestart = !sessionStorage.getItem("appStarted");

      if (isAppRestart) {
        console.log(
          "🔄 Primeira inicialização - resetando login (modo desenvolvimento)",
        );
        authService.logout();
        sessionStorage.setItem("appStarted", "true");
      }
    }
  }, []);

  // Verificar se usuário já está logado (seguindo padrão dos outros componentes)
  useEffect(() => {
    const checkExistingAuth = async () => {
      if (authService.isAuthenticated()) {
        try {
          // Validar se o token ainda é válido
          await authService.validateToken();

          // Se chegou aqui, token é válido, redirecionar baseado no tipo
          const userType = authService.getCurrentUserType();
          switch (userType) {
            case "admin":
              navigate("/admin/contents"); // TODO: trocar para "/admin/dashboard"
              break;
            case "specialist":
              navigate("/contents"); // TODO: trocar para "/admin/specialist-registration"
              break;
            case "parent":
            default:
              navigate("/contents");
              break;
          }
        } catch {
          // Token inválido, fazer logout e permitir novo login
          console.log("Token inválido, fazendo logout automático");
          authService.logout();
        }
      }
    };

    checkExistingAuth();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setEmailError("");
    setPasswordError("");

    let hasErrors = false;

    // Validações do frontend
    if (!email.trim()) {
      setEmailError("Digite seu email!");
      hasErrors = true;
    }

    if (!password.trim()) {
      setPasswordError("Digite sua senha!");
      hasErrors = true;
    }

    if (hasErrors) {
      return;
    }

    try {
      setLoading(true);

      // Chamada para o authService (seguindo padrão do moduleService)
      const response = await authService.loginAndStore({
        email: email.trim(),
        password: password.trim(),
      });

      console.log("✅ Login realizado com sucesso:", {
        userType: response.userType,
        hasToken: !!response.accessToken,
      });

      // Navegação baseada no tipo de usuário
      // TODO: Trocar os navigates quando as telas estiverem implementadas
      switch (response.userType) {
        case "admin":
          navigate("/admin/contents"); // TODO: trocar para "/admin/dashboard"
          break;
        case "specialist":
          navigate("/admin/specialist-registration"); // TODO: trocar para "/admin/specialist-registration"
          break;
        case "parent":
        default:
          navigate("/contents");
          break;
      }
    } catch (err) {
      console.error("❌ Erro no login:", err);
      setError("Email ou senha incorretos. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailFocus = () => {
    setEmailError("");
  };

  const handlePasswordFocus = () => {
    setPasswordError("");
  };

  const togglePassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="login-container">
      <div className="background-elements">
        <FatCircleIcon
          className="bg-circle top-left"
          color="#7ABBD7"
          width="39rem"
          height="39rem"
        />
        <CircleIcon
          className="bg-circle top-right"
          color="#FDC647"
          width="40rem"
          height="40rem"
        />
        <RedHeartIcon
          className="bg-heart red-heart bottom-left"
          color="#DF3841"
          width="30rem"
          height="30rem"
        />
        <CircleGreenHeartIcon
          className="bg-circle bottom-right"
          color="#61BC55"
          width="40rem"
          height="40rem"
        />
      </div>

      <div className="login-content">
        <div className="logo-section">
          <div className="logo">
            <CoraLogoIcon
              width="30rem"
              height="30rem"
              className="desktop-logo"
            />
            <CoraLogoIcon
              width="20rem"
              height="20rem"
              className="mobile-logo"
            />
          </div>
        </div>

        <div className="form-section">
          <h1>Seja bem-vindo!</h1>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                onFocus={handleEmailFocus}
                className={`input-field ${emailError ? "error" : ""}`}
              />
              {emailError && (
                <div className="input-error-message">{emailError}</div>
              )}
            </div>
            <div className="form-group">
              <div className="password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Senha"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  onFocus={handlePasswordFocus}
                  className={`input-field ${passwordError ? "error" : ""}`}
                />
                {passwordError && (
                  <div className="input-error-message">{passwordError}</div>
                )}
                <button
                  type="button"
                  className="eye-button"
                  onClick={togglePassword}
                  aria-label={showPassword ? "Esconder senha" : "Mostrar senha"}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    width="2rem"
                    height="2rem"
                  >
                    <path
                      d="M12 5.25C7.5 5.25 3.75 8.25 2.25 12C3.75 15.75 7.5 18.75 12 18.75C16.5 18.75 20.25 15.75 21.75 12C20.25 8.25 16.5 5.25 12 5.25Z"
                      stroke="#888"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 15.75C14.0711 15.75 15.75 14.0711 15.75 12C15.75 9.92893 14.0711 8.25 12 8.25C9.92893 8.25 8.25 9.92893 8.25 12C8.25 14.0711 9.92893 15.75 12 15.75Z"
                      stroke="#888"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div className="form-options">
              <div className="remember-me">
                <input
                  type="checkbox"
                  id="rememberPassword"
                  checked={rememberPassword}
                  onChange={(e) => setRememberPassword(e.target.checked)}
                />
                <label htmlFor="rememberPassword">Lembrar senha</label>
              </div>
              <a href="#" className="forgot-password">
                Esqueci minha senha
              </a>
            </div>

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? "Entrando..." : "Entrar"}
            </button>

            <div className="register-option">
              <p>
                Não tem uma conta? <a href="/registration">Cadastre-se</a>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
