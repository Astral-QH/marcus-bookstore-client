import { Link } from "react-router";
import { Icon } from "./AdminIcon";
type Props = {
  label: string;
  title: string;
  description: string;
  button: string;
  to: string;
  theme: string;
};
export default function Banner({
  label,
  title,
  description,
  button,
  to,
  theme,
}: Props) {
  return (
    <div className="hero-copy">
      <span>
        <Icon name="stars" />
        {label}
      </span>
      <h1>
        {title}
        {theme === "marcus" && <em>{description}</em>}
      </h1>
      {theme !== "marcus" && <p>{description}</p>}
      <Link to={to}>
        {button}
        <Icon name="arrow" />
      </Link>
    </div>
  );
}
