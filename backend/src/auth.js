const crypto = require('crypto');

function hashPassword(password){
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
}
function verifyPassword(password, hashedPassword){
    const [salt, hash] = hashedPassword.split(':');
    const attempt = crypto.scryptSync(password, salt, 64).toString('hex');
    return hash === attempt;
}

function requireLogin(req,res,next){
    if(!req.session.user){
        return res.status(401).json({error: 'Unauthorized'});
    }
    next();
}

function requireOwner(req,res,next){
    if (!req.session.user){
        return res.status(401).json({error: 'Unauthorized'});
    }
    if (req.session.user.role !== 'owner'){
        return res.status(403).json({error: 'Forbidden'});
    }
    next();
}

module.exports = { hashPassword, verifyPassword, requireLogin, requireOwner };
