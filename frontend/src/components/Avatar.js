import { imageUrl } from "../api/api";

function Avatar(props) {
  return (
    <img
      className={props.large ? "avatar avatar-large" : "avatar"}
      src={imageUrl(props.picture)}
      alt={props.name ? props.name + " profile" : "No profile picture"}
      onError={(e) => {
        e.target.src = "/placeholder.svg";
      }}
    />
  );
}

export default Avatar;
