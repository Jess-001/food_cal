import useAxiosFetch from "../hooks/useAxiosFetch";

function Users() {
  const { data, fetchError, isLoading } = useAxiosFetch(
    "https://jsonplaceholder.typicode.com/users"
  );

  if (isLoading) return <p>Loading...</p>;
  if (fetchError) return <p>Error: {fetchError}</p>;

  return (
    <div>
      {data.map(user => (
        <p key={user.id}>{user.name}</p>
      ))}
    </div>
  );
}

export default Users;