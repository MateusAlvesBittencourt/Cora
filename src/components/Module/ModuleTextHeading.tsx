import CircleHeartIcon from "../../icons/CircleHeartIcon";

type Props = {
  title: string;
  setTitle?: (v: string) => void;
  body: string;
  setBody?: (v: string) => void;
  readOnly?: boolean;
};

export default function ModuleTextHeading({
  title,
  setTitle,
  body,
  setBody,
  readOnly = false,
}: Props) {
  return (
    <div className="container-title">
      <input
        type="text"
        className="title"
        value={title}
        onChange={(e) => setTitle?.(e.target.value)}
        placeholder="Digite o título…"
        readOnly={readOnly || !setTitle}
      />

      <textarea
        className="textarea"
        value={body}
        onChange={(e) => setBody?.(e.target.value)}
        placeholder="Digite aqui o texto…"
        readOnly={readOnly || !setBody}
      />
    </div>
  );
}
