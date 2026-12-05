import { useParams } from "react-router-dom";

function Member() {
  const params = useParams();
  return <h1>Member profile: {params.name}</h1>;
}

export default Member;
