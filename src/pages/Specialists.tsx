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
import EditIcon from '@mui/icons-material/Edit';

const ITEMS_PER_PAGE = 5;

const Specialists: React.FC = () => {
  const { userType } = useAuth();
  const isAdmin = userType === "admin";

  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError(false);
    setCursor(null);
    try {
      const res = await SpecialistService.getSpecialists({
        search: searchTerm || undefined,
        cursor: null,
        take: ITEMS_PER_PAGE,
      });
      setSpecialists(res.data || []);
      setCursor(res.nextCursor ?? null);
      setHasMore(Boolean(res.nextCursor));
    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const res = await SpecialistService.getSpecialists({
        search: searchTerm || undefined,
        cursor: cursor || undefined,
        take: ITEMS_PER_PAGE,
      });
      setSpecialists((p) => [...p, ...(res.data || [])]);
      setCursor(res.nextCursor ?? null);
      setHasMore(Boolean(res.nextCursor));
    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, searchTerm, cursor]);

  const observer = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (loadingMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          loadMore();
        }
      });
      if (node) observer.current.observe(node);
    },
    [loadingMore, hasMore, loadMore]
  );

  return (
    <>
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
        <img src={ClaraImg} alt="Clara character" className={`${styles.characterImg} ${styles.clara}`} />
        <img src={CoraImg} alt="Cora character" className={`${styles.characterImg} ${styles.cora}`} />
        <img src={RafaImg} alt="Rafa character" className={`${styles.characterImg} ${styles.rafa}`} />
        <img src={VitorImg} alt="Vitor character" className={`${styles.characterImg} ${styles.vitorUpside}`} />
      </div>
  <div className={styles.specialistsPage}>
        <div className={styles.headerSearchSection}>
          <div className={styles.headerRow}>
            <div className={styles.headerText}>
              <h1 className={styles.specialistsGreeting}>Olá, Maria!</h1>
              <p className={styles.specialistsSubtitle}></p>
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
        ) : error ? (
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
                      <img src={s.profile_picture} alt={`${s.name} avatar`} />
                    ) : (
                      <div className={styles.avatarPlaceholder}>👤</div>
                    )}
                  </div>
                  <div className={styles.cardBody}>
                    <div className={styles.cardHeader}>
                      <div>
                        <div className={styles.name}>{s.name} - {s.specialist_profile.specialty}</div>
                        <div className={styles.council}>Número do Conselho: {s.specialist_profile.council_number}</div>
                      </div>
                      {isAdmin && (
                        <button className={styles.editBtn} aria-label="Editar especialista" onClick={() => { }}>
                          <EditIcon className={styles.editIcon} />
                        </button>
                      )}
                    </div>
                    <p className={styles.bio}>{s.specialist_profile.description}</p>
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
                  <button className={styles.publishBtn} onClick={loadMore}>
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
    </>
  );
};

export default Specialists;
