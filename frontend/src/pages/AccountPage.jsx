export default function AccountPage({user}){
    return(
        <section>
            <h2>My Account</h2>
            <p>Welcome, {user.name}!</p>
            <p>Role: {user.role}</p>
        </section>
    )
}