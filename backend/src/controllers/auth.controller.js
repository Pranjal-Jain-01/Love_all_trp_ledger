const jwt =require("jsonwebtoken");
const prisma = require("../database/prisma");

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

async function loginNgo(req, res) {
    try {
        const { ngoid, password } = req.body;

        if (!ngoid || !password) {
            return res.status(400).json({
                message: "NGO ID and password are required"
            });
        }

        const user = await prisma.user.findFirst({
            where: {
                ngoId: ngoid,
                role: "NGO"
            }
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid NGO ID or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(password,user.password);

        if (!isPasswordValid) {
            return res.status(400).json({
                message: "Invalid NGO ID or password"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.cookie("token", token) 

        return res.status(200).json({
            message: "NGO logged in successfully",
            user: {
                id: user.id,
                ngoid: user.ngoId,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("NGO Login Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function logoutUser(res) {
    try {
        res.clearCookie("token");

        return res.status(400).json({
            message: "User logged out successfully"
        });

    } catch (error) {
        console.error("Logout Error:", error);

        return res.status(400).json({
            message: "Internal server error"
        });
    }
}

async function logoutNgo(res) {
    try {
        res.clearCookie("token");

        return res.status(400).json({
            message: " NGO logged out successfully"
        });

    } catch (error) {
        console.error("Logout Error:", error);

        return res.status(400).json({
            message: "Internal server error"
        });
    }
}




module.exports={
    createUser
    ,loginUser
    ,loginNgo
    ,logoutUser
    ,logoutNgo
};

