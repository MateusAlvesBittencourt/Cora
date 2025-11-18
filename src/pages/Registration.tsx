import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import FatCircleIcon from "../icons/FatCircleIcon";
import CircleIcon from "../icons/CircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import ArrowIcon from "../icons/ArrowIcon";
import "../styles/Registration.css";
import CoraGroupImage from "../assets/CoraGroup.png";
import AvatarSelectorModal from "../components/AvatarSelectorModal";
import userService from "../services/userService";

const Registration: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formCompleted, setFormCompleted] = useState(false);

  const [userData, setUserData] = useState({
    fullName: "",
    phone: "",
    email: "",
    birthDate: "",
    password: "",
    confirmPassword: "",
  });

  const [childData, setChildData] = useState({
    fullName: "",
    birthDate: "",
  });

  const [children, setChildren] = useState<
    Array<{ fullName: string; birthDate: string }>
  >([]);

  const removeChild = (index: number) => {
    const updatedChildren = [...children];
    updatedChildren.splice(index, 1);
    setChildren(updatedChildren);
  };

  const validatePhone = (phone: string): string => {
    const numbersOnly = phone.replace(/\D/g, "");

    if (numbersOnly.length < 10 || numbersOnly.length > 11) {
      return "Telefone inválido. Digite DDD + número (mínimo 10 dígitos)";
    }

    return "";
  };

  const validateEmail = (email: string): string => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Email inválido";
    }
    return "";
  };

  const validatePassword = (password: string): string => {
    if (password.length < 6) {
      return "A senha deve ter pelo menos 6 caracteres";
    }
    return "";
  };

  const validateConfirmPassword = (
    password: string,
    confirmPassword: string,
  ): string => {
    if (password !== confirmPassword) {
      return "As senhas não coincidem";
    }
    return "";
  };

  const validateDate = (date: string): string => {
    const selectedDate = new Date(date);
    if (isNaN(selectedDate.getTime())) {
      return "Data inválida";
    }

    const minDate = new Date("1900-01-01");
    const today = new Date();

    selectedDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    if (selectedDate < minDate) {
      return "A data de nascimento não pode ser anterior a 01/01/1900";
    }

    if (selectedDate > today) {
      return "A data de nascimento não pode ser maior que a data atual";
    }

    return "";
  };

  const validateCompleteName = (name: string): string => {
    if (!name.trim()) {
      return "Nome completo é obrigatório";
    }
    return "";
  };

  const handleUserDataChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const updatedUserData = {
      ...userData,
      [name]: value,
    };

    setUserData(updatedUserData);

    let errorMessage = "";
    switch (name) {
      case "phone":
        errorMessage = validatePhone(value);
        break;
      case "email":
        errorMessage = validateEmail(value);
        break;
      case "password":
        errorMessage = validatePassword(value);
        break;
      case "confirmPassword":
        errorMessage = validateConfirmPassword(updatedUserData.password, value);
        break;
      case "birthDate":
        errorMessage = validateDate(value);
        break;
    }

    const newErrors = {
      ...errors,
      [name]: errorMessage,
    };
    setErrors(newErrors);

    const allFieldsFilled = Boolean(
      updatedUserData.fullName &&
      updatedUserData.phone &&
      updatedUserData.email &&
      updatedUserData.birthDate &&
      updatedUserData.password &&
      updatedUserData.confirmPassword,
    );

    const hasNoErrors = Object.values(newErrors).every((error) => !error);

    setFormCompleted(allFieldsFilled && hasNoErrors);
  };

  const handleChildDataChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setChildData((prevState) => ({
      ...prevState,
      [name]: value,
    }));

    setErrors((prev) => {
      const updated = { ...prev };

      if (name === "birthDate") {
        const errorMessage = validateDate(value);
        if (errorMessage) updated.childDateError = errorMessage;
        else delete updated.childDateError;
      }

      if (name === "fullName") {
        const nameErrorMessage = validateCompleteName(value);
        if (nameErrorMessage) updated.childNameError = nameErrorMessage;
        else delete updated.childNameError;
      }

      return updated;
    });
  };

  const addChild = () => {
    const newErrors: Record<string, string> = {};

    if (!childData.fullName) {
      newErrors.childNameError = "Nome completo é obrigatório";
    }

    if (!childData.birthDate) {
      newErrors.childDateError = "Data de nascimento é obrigatória";
    } else {
      const dateError = validateDate(childData.birthDate);
      if (dateError) {
        newErrors.childDateError = dateError;
      }
    }

    setErrors((prev) => ({ ...prev, ...newErrors }));

    if (Object.keys(newErrors).length === 0) {
      setChildren([...children, { ...childData }]);
      setChildData({ fullName: "", birthDate: "" });
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.childNameError;
        delete newErrors.childDateError;
        return newErrors;
      });
    }
  };

  const getAgeGroup = (birthDate: string): string => {
    const today = new Date();
    const dob = new Date(birthDate);
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    if (age <= 3) return "0-3";
    if (age <= 6) return "4-6";
    if (age <= 12) return "7-12";
    if (age <= 17) return "13-17";
    return "18+";
  };


  const completeRegistration = async () => {
    if (children.length > 0 || childData.fullName || childData.birthDate) {
      let allChildren = [...children];
      if (childData.fullName || childData.birthDate) {
        const newErrors: Record<string, string> = {};

        if (!childData.fullName) {
          newErrors.childNameError = "Nome completo é obrigatório";
        }

        if (!childData.birthDate) {
          newErrors.childDateError = "Data de nascimento é obrigatória";
        } else {
          const dateError = validateDate(childData.birthDate);
          if (dateError) {
            newErrors.childDateError = dateError;
          }
        }

        setErrors((prev) => ({ ...prev, ...newErrors }));

        if (Object.keys(newErrors).length > 0) {
          return;
        }

        if (childData.fullName && childData.birthDate) {
          allChildren = [...children, { ...childData }];
          setChildren(allChildren);
        }
      }

      const requestBody = {
        name: userData.fullName,
        email: userData.email,
        password: userData.password,
        user_type: "parent" as const,
        profile_picture: "",
        children: allChildren.map((child) => ({
          name: child.fullName,
          birth_date: child.birthDate,
          age_group: getAgeGroup(child.birthDate),
        })),
      };


      try {
        await userService.register(requestBody);
        navigate("/login");
      } catch (err) {
        console.error("Erro ao finalizar cadastro:", err);
        alert("Erro ao finalizar cadastro. Tente novamente.");
      }

      console.log("Dados que seriam enviados para o backend:", requestBody);
      navigate("/login");
    } else {
      alert("Por favor, adicione pelo menos uma criança");
    }
  };

  const handleVoltar = () => {
    if (step === 2) {
      setStep(1);
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="registration-container">
      <div className="top-bar">
        <button className="voltar-button" onClick={handleVoltar}>
          <ArrowIcon
            className="voltar-icon"
            color="#ED67A3"
            circleColor="#FFFFFF"
          />{" "}
          Voltar
        </button>
      </div>

      <div className="background-elements">
        <FatCircleIcon
          className="bg-circle top-left"
          color="#7ABBD7"
          width={400}
          height={400}
        />
        <CircleIcon
          className="bg-circle top-right"
          color="#FDC647"
          width={300}
          height={300}
        />
        <RedHeartIcon
          className="bg-heart bottom-left"
          color="#DF3841"
          width={350}
          height={350}
        />
        <CircleGreenHeartIcon
          className="bg-circle bottom-right"
          color="#61BC55"
          width={350}
          height={350}
        />

        <img
          src={CoraGroupImage}
          alt="Grupo Cora"
          className="cora-group-image"
        />
      </div>

      {step === 1 ? (
        <div className="registration-content">


          <div className="form-section">
            <h1 className="registration-title">Faça seu cadastro!</h1>

            <div className="AvatarSelectorModal">
              <AvatarSelectorModal />
            </div>
            

            <form
              onSubmit={(e) => {
                e.preventDefault();

                const newErrors: Record<string, string> = {};

                if (!userData.fullName) {
                  newErrors.fullName = "Nome completo é obrigatório";
                }

                if (!userData.phone) {
                  newErrors.phone = "Telefone é obrigatório";
                } else {
                  const phoneError = validatePhone(userData.phone);
                  if (phoneError) newErrors.phone = phoneError;
                }

                if (!userData.email) {
                  newErrors.email = "Email é obrigatório";
                } else {
                  const emailError = validateEmail(userData.email);
                  if (emailError) newErrors.email = emailError;
                }

                if (!userData.birthDate) {
                  newErrors.birthDate = "Data de nascimento é obrigatória";
                } else {
                  const dateError = validateDate(userData.birthDate);
                  if (dateError) newErrors.birthDate = dateError;
                }

                if (!userData.password) {
                  newErrors.password = "Senha é obrigatória";
                } else {
                  const passwordError = validatePassword(userData.password);
                  if (passwordError) newErrors.password = passwordError;
                }

                if (!userData.confirmPassword) {
                  newErrors.confirmPassword =
                    "Confirmação de senha é obrigatória";
                } else {
                  const confirmError = validateConfirmPassword(
                    userData.password,
                    userData.confirmPassword,
                  );
                  if (confirmError) newErrors.confirmPassword = confirmError;
                }

                setErrors(newErrors);

                if (Object.keys(newErrors).length === 0) {
                  setStep(2);
                }
              }}
            >
              <div className="form-group">
                <label htmlFor="fullName">
                  Nome Completo<span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={userData.fullName}
                  onChange={handleUserDataChange}
                  onKeyDown={(e) => {
                    if (/[0-9]/.test(e.key)) e.preventDefault();
                  }}
                  placeholder="Nome Completo"
                  required
                />

                {errors.fullName && (
                  <span className="error-message">{errors.fullName}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="phone">
                  Telefone<span className="required">*</span>
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={userData.phone}
                  onChange={handleUserDataChange}
                  placeholder="DDD + número (Ex: 99 99999-9999)"
                  required
                />
                {errors.phone && (
                  <span className="error-message">{errors.phone}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  Email<span className="required">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={userData.email}
                  onChange={handleUserDataChange}
                  placeholder="exemplo@email.com"
                  required
                />
                {errors.email && (
                  <span className="error-message">{errors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="birthDate">
                  Data de Nascimento<span className="required">*</span>
                </label>
                <input
                  type="date"
                  id="birthDate"
                  name="birthDate"
                  value={userData.birthDate}
                  onChange={handleUserDataChange}
                  required
                />
                {errors.birthDate && (
                  <span className="error-message">{errors.birthDate}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="password">
                  Senha<span className="required">*</span>
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={userData.password}
                  onChange={handleUserDataChange}
                  placeholder="Mínimo 6 caracteres"
                  required
                />
                {errors.password && (
                  <span className="error-message">{errors.password}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">
                  Confirmar Senha<span className="required">*</span>
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={userData.confirmPassword}
                  onChange={handleUserDataChange}
                  placeholder="Confirme sua senha"
                  required
                />
                {errors.confirmPassword && (
                  <span className="error-message">
                    {errors.confirmPassword}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className={`confirmar-button ${formCompleted ? "completed" : ""
                  }`}
              >
                Próximo
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="registration-content child-info">

          <div className="child-form-container">
            <h1 className="child-title">Informações da criança!</h1>

            <form>
              <div className="form-group">
                <label htmlFor="childFullName">
                  Nome Completo<span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="childFullName"
                  name="fullName"
                  value={childData.fullName}
                  onChange={handleChildDataChange}
                  placeholder="Nome Completo"
                  required
                />
                {errors.childNameError && (
                  <span className="error-message">{errors.childNameError}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="childBirthDate">
                  Data de Nascimento<span className="required">*</span>
                </label>
                <input
                  type="date"
                  id="childBirthDate"
                  name="birthDate"
                  value={childData.birthDate}
                  onChange={handleChildDataChange}
                  required
                  min="1900-01-01"
                  max={new Date().toLocaleDateString("en-CA")}
                />
                {errors.childDateError && (
                  <span className="error-message">{errors.childDateError}</span>
                )}
              </div>

              {children.length > 0 && (
                <div className="registered-children">
                  <h3>Crianças a serem cadastradas: {children.length}</h3>
                  <ul className="children-list">
                    {children.map((child, index) => (
                      <li key={index} className="child-item">
                        <span className="child-info">
                          {child.fullName} -{" "}
                          {child.birthDate &&
                            new Date(child.birthDate + "T00:00:00").toLocaleDateString("pt-BR")}
                        </span>
                        <button
                          type="button"
                          className="remove-child-button"
                          onClick={() => removeChild(index)}
                          aria-label="Remover criança"
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="button-group">
                <button
                  type="button"
                  className="add-child-button"
                  onClick={addChild}
                >
                  Adicionar Criança
                </button>
                <button
                  type="button"
                  className="finalizar-button"
                  onClick={completeRegistration}
                  disabled={children.length === 0}
                >
                  Finalizar Cadastro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Registration;
