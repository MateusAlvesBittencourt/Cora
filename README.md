# cora-frontend

Projeto frontend desenvolvido com **React**, **TypeScript** e **Vite**.

## Pré-requisitos

- [Node.js](https://nodejs.org/) (recomendado versão 18+)
- [npm](https://www.npmjs.com/) (gerenciador de pacotes)

## Instalação

1. **Clone o repositório:**

   ```sh
   git clone <url-do-repositorio>
   cd cora-frontend
   ```

2. **Instale as dependências:**

   ```sh
   npm install
   ```

   Principais dependências instaladas:
   - `react` e `react-dom`: biblioteca principal de UI.
   - `typescript`: tipagem estática.
   - `vite`: bundler e servidor de desenvolvimento.
   - `@vitejs/plugin-react` ou `@vitejs/plugin-react-swc`: integração React + Vite.
   - Tipagens: `@types/react`, `@types/react-dom`.
   - Ferramentas de lint: `eslint`, `eslint-plugin-react-x`, `eslint-plugin-react-dom`.

3. **Rodando o projeto:**
   ```sh
   npm run dev
   ```
   O projeto estará disponível em `http://localhost:5173` (ou porta configurada).

## Scripts disponíveis

- `npm run dev`: inicia o servidor de desenvolvimento com HMR.
- `npm run build`: gera os arquivos otimizados para produção na pasta `dist`.
- `npm run preview`: executa um servidor local para visualizar o build de produção.
- `npm run lint`: executa o ESLint para verificar problemas de código.

## Estrutura de Pastas

```
src/
  components/      # Componentes reutilizáveis
  icons/           # Ícones SVG como componentes React
  pages/           # Páginas principais da aplicação
  styles/          # Estilos globais e específicos
  App.tsx          # Componente principal
  main.tsx         # Ponto de entrada da aplicação
public/            # Arquivos públicos (index.html, favicon, etc)
```

## Configuração do ESLint

O projeto utiliza ESLint para garantir qualidade e padronização do código. Exemplo de configuração recomendada:

```js
export default tseslint.config([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      ...tseslint.configs.recommendedTypeChecked,
      // ...tseslint.configs.strictTypeChecked, // Para regras mais rígidas
      // ...tseslint.configs.stylisticTypeChecked, // Para regras de estilo
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
]);
```

Plugins recomendados para React:

```js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default tseslint.config([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      reactX.configs["recommended-typescript"],
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
]);
```

## Dependências principais

Instale todas as dependências essenciais com:

```sh
npm install react react-dom typescript vite @vitejs/plugin-react @types/react @types/react-dom eslint eslint-plugin-react-x eslint-plugin-react-dom
```

## Dicas e Solução de Problemas

- **Erro de tipagem:** Certifique-se de que as dependências de tipagem (`@types/react`, `@types/react-dom`) estão instaladas.
- **Problemas com ESLint:** Verifique se o arquivo de configuração (`.eslintrc.js` ou `eslint.config.js`) está correto e se os plugins estão instalados.
- **Atualize dependências:** Use `npm update` para manter as libs atualizadas.
- **Limpe cache:** Se necessário, remova a pasta `node_modules` e o arquivo `package-lock.json`, depois rode `npm install` novamente.

## Referências

- [Documentação React](https://react.dev/)
- [Documentação Vite](https://vitejs.dev/)
- [Documentação TypeScript](https://www.typescriptlang.org/)
- [Documentação ESLint](https://eslint.org/)

---

Projeto desenvolvido para disciplina de AGES - PUCRS.
