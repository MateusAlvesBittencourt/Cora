import React, { useCallback, useEffect, useRef, useState } from "react";
import styles from "../styles/Specialists.module.css";
import CircleIcon from "../icons/CircleIcon";
import FatCircleIcon from "../icons/FatCircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import ClaraImg from "../assets/Clara.png";
import CoraImg from "../assets/Cora.png";
import RafaImg from "../assets/Rafa.png";
import VitorImg from "../assets/Vitor.png";
import SearchBar from "../components/SearchBar";
import EmptyState from "../components/EmptyState";
import SpecialistService from "../services/SpecialistService";
import type { Specialist } from "../types/specialist";
import { useAuth } from "../context/AuthContext";
import EditIcon from "@mui/icons-material/Edit";
import { useNavigate } from "react-router-dom";
import userService from "../services/userService";
import type { UserResponseDto } from "../types/user";
import authService from "../services/authService";

const ITEMS_PER_PAGE = 5;

// Normaliza QUALQUER formato vindo da API para o tipo Specialist usado na tela
const normalizeSpecialistsResponse = (raw: any[]): Specialist[] => {
  if (!Array.isArray(raw)) return [];

  return raw.map((item) => {
    // caso o backend já devolva no formato "user" com specialist_profile
    if (item.specialist_profile) {
      return {
        user_id: item.user_id ?? item.id ?? "",
        name: item.name ?? "",
        profile_picture: item.profile_picture ?? null,
        specialist_profile: {
          specialty:
            item.specialist_profile.specialty ??
            item.specialist_profile.especialidade ??
            item.especialidade ??
            "",
          council_number:
            item.specialist_profile.council_number ??
            item.specialist_profile.numero_conselho ??
            item.numero_conselho ??
            "",
          description:
            item.specialist_profile.description ??
            item.specialist_profile.biografia ??
            item.biografia ??
            "",
        },
      } as Specialist;
    }

    // caso seja o DTO em português (id / nome_completo / foto / especialidade / numero_conselho / biografia)
    return {
      user_id: item.user_id ?? item.id ?? "",
      name: item.name ?? item.nome_completo ?? "",
      profile_picture: item.profile_picture ?? item.foto ?? null,
      specialist_profile: {
        specialty: item.especialidade ?? item.specialty ?? "",
        council_number: item.numero_conselho ?? item.council_number ?? "",
        description: item.biografia ?? item.description ?? "",
      },
    } as Specialist;
  });
};

const Specialists: React.FC = () => {
  const navigate = useNavigate()
  const isAdmin = authService.getCurrentUserType() === "admin"
  const [userData, setUserData] = useState<UserResponseDto | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedValue, setDebouncedValue] = useState<string | undefined>();
  const delay = 500;
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  useEffect(() => {
  const handler = setTimeout(() => {
    setDebouncedValue(searchTerm);
  }, 500);

  return () => clearTimeout(handler);
}, [searchTerm]);

  // Carrega a primeira página (ou recarrega quando muda a busca)
  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError(false);
    setSpecialists([]);
    setPage(1);
    setHasMore(true);

    try {
      const raw = await SpecialistService.getSpecialists({
        name: debouncedValue || undefined,
        page: 1,
        limit: ITEMS_PER_PAGE,
      });

      const data = normalizeSpecialistsResponse(raw || []);
      setSpecialists(data);
      setHasMore(data.length === ITEMS_PER_PAGE);
    } catch (e) {
      console.error("Erro ao carregar especialistas:", e);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [debouncedValue]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

    useEffect(() => {
      const fetchUser = async () => {
        try {
          const user = await userService.getCurrentUser();
          setUserData(user);
        } catch (err) {
          console.error("Erro ao carregar usuário:", err);
        } finally {
          setUserLoading(false);
        }
      };
  
      fetchUser();
    }, []);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);

    try {
      const nextPage = page + 1;
      const raw = await SpecialistService.getSpecialists({
        name: searchTerm || undefined,
        page: nextPage,
        limit: ITEMS_PER_PAGE,
      });

      const data = normalizeSpecialistsResponse(raw || []);
      setSpecialists((prev) => [...prev, ...data]);
      setPage(nextPage);
      setHasMore(data.length === ITEMS_PER_PAGE);
    } catch (e) {
      console.error("Erro ao carregar mais especialistas:", e);
      setError(true);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, page, searchTerm]);

  const observer = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (loading || loadingMore) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore && !error) {
          loadMore();
        }
      });

      if (node) observer.current.observe(node);
    },
    [loadMore, loading, loadingMore, hasMore, error]
  );

  const handleEditSpecialist = (userId: string) => {
    navigate(`/admin/edit-specialists/${userId}`);
  };

  return (
    <div>
      <div className={styles.backgroundElements}>
        <FatCircleIcon
          className={`${styles.bgCircle} ${styles.topLeft}`}
          color="#7ABBD7"
          width="30rem"
          height="30rem"
        />
        <CircleIcon
          className={`${styles.bgCircle} ${styles.topRight}`}
          color="#FDC647"
          width="25rem"
          height="25rem"
        />
        <RedHeartIcon
          className={`${styles.bgHeart} ${styles.redHeart} ${styles.bottomLeft}`}
          color="#DF3841"
          width="25rem"
          height="25rem"
        />
        <CircleGreenHeartIcon
          className={`${styles.bgCircle} ${styles.bottomRight}`}
          color="#61BC55"
          width="25rem"
          height="25rem"
        />
      </div>

      <div className={styles.characterImages}>
        <img
          src={ClaraImg}
          alt="Clara character"
          className={`${styles.characterImg} ${styles.clara}`}
        />
        <img
          src={CoraImg}
          alt="Cora character"
          className={`${styles.characterImg} ${styles.cora}`}
        />
        <img
          src={RafaImg}
          alt="Rafa character"
          className={`${styles.characterImg} ${styles.rafa}`}
        />
        <img
          src={VitorImg}
          alt="Vitor character"
          className={`${styles.characterImg} ${styles.vitorUpside}`}
        />
      </div>

      <div className={styles.specialistsPage}>
        <div className={styles.headerSearchSection}>
          <div className={styles.headerRow}>
            <div className={styles.headerText}>
              <h1 className={styles.specialistsGreeting}>
                Olá{userData ? `, ${userData.name}` : ""}!
              </h1>
              <p className={styles.specialistsSubtitle}>
                Estes são os profissionais da nossa plataforma.
              </p>
            </div>
            <div />
          </div>

          <div className={styles.searchContainer}>
            <div className={styles.searchBarWrap}>
              <SearchBar onSearch={setSearchTerm} />
            </div>
          </div>
        </div>

        <div className={styles.listWrap}>
          {loading ? (
            <div className={styles.loading}>Carregando especialistas...</div>
          ) : error && specialists.length === 0 ? (
            <div className={styles.errorContainer}>
              <p>Ocorreu um erro ao carregar os especialistas.</p>
              <button className={styles.publishBtn} onClick={loadInitial}>
                Tentar novamente
              </button>
            </div>
          ) : specialists.length === 0 ? (
            <EmptyState
              icon="👩‍⚕️"
              title="Nenhum especialista encontrado."
              description={
                searchTerm.trim()
                  ? "Nenhum especialista corresponde à sua busca."
                  : "Ainda não há especialistas cadastrados."
              }
              type={searchTerm.trim() ? "search" : "empty"}
            />
          ) : (
            <>
              <div className={styles.cards}>
                {specialists.map((s) => (
                  <div key={s.user_id} className={styles.card}>
                    <div className={styles.avatar}>
                      {s.profile_picture ? (
                        <img
                          src={s.profile_picture}
                          alt={`${s.name} avatar`}
                        />
                      ) : (
                        <div className={styles.avatarPlaceholder}>👤</div>
                      )}
                    </div>
                    <div className={styles.cardBody}>
                      <div className={styles.cardHeader}>
                        <div>
                          <div className={styles.name}>
                            {s.name} - {s.specialist_profile.specialty}
                          </div>
                          <div className={styles.council}>
                            Número do Conselho:{" "}
                            {s.specialist_profile.council_number}
                          </div>
                        </div>
                        {isAdmin && (
                          <button
                            className={styles.editBtn}
                            aria-label="Editar especialista"
                            onClick={() => handleEditSpecialist(s.user_id)}
                          >
                            <EditIcon className={styles.editIcon} />
                          </button>
                        )}
                      </div>
                      <p className={styles.bio}>
                        {s.specialist_profile.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className={styles.footerActions}>
                {loadingMore ? (
                  <div className={styles.loading}>Carregando mais...</div>
                ) : error && hasMore ? (
                  <div className={styles.errorContainer}>
                    <p>Falha ao carregar mais especialistas.</p>
                    <button
                      className={styles.publishBtn}
                      onClick={loadMore}
                    >
                      Tentar novamente
                    </button>
                  </div>
                ) : hasMore ? (
                  <div ref={loadMoreRef} />
                ) : null}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Specialists;
