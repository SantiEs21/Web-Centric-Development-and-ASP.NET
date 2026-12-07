export default function AdminPage({user}){
    return(
        <section>
            <h2>Administration</h2>
            <p>Welcome, {user.name}!</p>
            <p>Role: {user.role}</p>
        </section>
    )
}