import React, { useState } from "react";
import styles from "../styles/SearchBar.module.css";
import SearchIcon from "../icons/SearchIcon";

interface SearchBarProps {
  onSearch?: (searchTerm: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  const [searchValue, setSearchValue] = useState("");

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    onSearch?.(value);
  };

  return (
    <div className={styles.searchBarContainer}>
      <span className={styles.icon}>
        <SearchIcon width="3.5rem" height="3rem" />
      </span>
      <input
        className={styles.input}
        type="text"
        value={searchValue}
        onChange={handleInputChange}
        placeholder="Pesquise"
        aria-label="Pesquisar"
      />
    </div>
  );
};

export default SearchBar;
