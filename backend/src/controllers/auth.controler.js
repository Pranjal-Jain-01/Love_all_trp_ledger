const JWT=require("jsonwebtoken");
const {prisma}=require(".../prisma/schema.prisma");

async function createUser(req, res){
        const {username, email, password } = req.body;

        const isuserExists = await prisma.User.findFirst({
           $or: [
            {username },
            {email}
           ]
        });

        if(isuserExists){
             return res.status(400).json({
            message: "User already exists"  
        })
    }

        const hash = await bcrypt.hash(password, 10);

        const user = await prisma.User.create({
            username,
            email,
            password: hash,
            role
        })


        const token = jwt.sign({
    id : user._id,
    role: user.role}, process.env.JWT_SECRET)

    res.cookie('token', token)

    res.status(201).json({
        message: "User registered successfully",
        user: {
            username: user.username,
            email: user.email,
            role: user.role
        }
    })

}

async function loginUser(req, res) {
    const {username , email, password} = req.body;

    const user = await prisma.User.findFirst({
        $or: [
            {username},
            {email}
        ]
    });
    if(!user){
        return res.status(400).json({
            message: "User not found"
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if(!isPasswordValid){
        return res.status(400).json({
            message: "Invalid password" 
        })
    }

    const token = jwt.sign({
        id: user._id,
        role: user.role
    }, process.env.JWT_SECRET)

    res.cookie('token', token)

    res.status(200).json({
        message: "User logged in successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
        }
    })
}
module.exports={createUser,loginUser};

