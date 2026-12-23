import Site from '@/components/Site';

// Age and the journey durations are computed from today's date. Rebuilding the
// page daily keeps them current, and handing the server's date to the client
// keeps hydration from disagreeing with the prerendered HTML.
export const revalidate = 86400;

const Home = () => <Site now={Date.now()} />;

export default Home;
