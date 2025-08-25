import { useRouter } from "next/router";
import dynamic from "next/dynamic";

export default function Navigator() {
  const router = useRouter();
  const { navigator } = router.query;

  const NavigatorComponent = dynamic(() => {
    if (navigator === "welcome") {
      return import(`../../components/Chat/SamuraiChat`).catch(() => () => (
        <p>Welcome Not Found</p>
      ));
    } else {
      return Promise.resolve(() => <p>Something else Not Found</p>);
    }
  });

  return <NavigatorComponent />;
}
