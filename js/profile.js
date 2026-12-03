(function () {

let username = document.getElementById('username');

// Find the logged-in user. Checks every stored key (not just the first),
// skipping entries that aren't user accounts, such as hexaview_db.
let activeUser = () => {
    for (let i = 0; i < allUserNames.length; i++) {
        let user;
        try {
            user = JSON.parse(allUsers[allUserNames[i]]);
        } catch {
            continue;
        }
        if (user && user.userName && user.login == true) {
            return user;
        }
    }
    return null;
}

let user = activeUser();
if (user) {
    username.innerText = user.userName;
}

const userProfiles = [...document.getElementsByClassName('user')]
const addProfile = document.getElementById('add-user')

console.log(userProfiles)
userProfiles.forEach(element => {
    element.addEventListener('click', () => {
        location.href = './home.html'
    })
});

addProfile.onclick = () => {
    alert('You cant do that right now!!!')
}
})();
