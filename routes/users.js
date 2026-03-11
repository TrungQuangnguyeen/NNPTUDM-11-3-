var express = require('express');
var router = express.Router();
let userModel = require('../schemas/users')

router.get('/', async function (req, res, next) {
  let users = await userModel.find({
    isDeleted: false
  }).populate({
    path: 'role',
    select: 'name description'
  })
  res.send(users);
});

router.post('/enable', async function (req, res, next) {
  let email = req.body.email;
  let username = req.body.username;
  let user = await userModel.findOne({
    email: email,
    username: username,
    isDeleted: false
  })

  if (!user) {
    return res.status(404).send({
      message: 'USER NOT FOUND'
    })
  }

  user.status = true;
  await user.save();
  res.send(user)
})

router.post('/disable', async function (req, res, next) {
  let email = req.body.email;
  let username = req.body.username;
  let user = await userModel.findOne({
    email: email,
    username: username,
    isDeleted: false
  })

  if (!user) {
    return res.status(404).send({
      message: 'USER NOT FOUND'
    })
  }

  user.status = false;
  await user.save();
  res.send(user)
})

router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findById(id).populate({
      path: 'role',
      select: 'name description'
    });
    if (!result || result.isDeleted) {
      res.status(404).send({
        message: 'ID NOT FOUND'
      });
    } else {
      res.send(result)
    }
  } catch (error) {
    res.status(404).send({
      message: 'ID NOT FOUND'
    });
  }
});

router.post('/', async function (req, res, next) {
  try {
    let newUser = new userModel({
      username: req.body.username,
      password: req.body.password,
      email: req.body.email,
      fullName: req.body.fullName,
      avatarUrl: req.body.avatarUrl,
      status: req.body.status,
      role: req.body.role,
      loginCount: req.body.loginCount
    })
    await newUser.save();
    res.send(newUser)
  } catch (error) {
    res.status(400).send(error)
  }
})

router.put('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true
      }
    )
    if (!result || result.isDeleted) {
      return res.status(404).send({
        message: 'ID NOT FOUND'
      })
    }
    res.send(result)
  } catch (error) {
    res.status(404).send(error)
  }
})

router.delete('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findById(id);
    if (!result || result.isDeleted) {
      res.status(404).send({
        message: 'ID NOT FOUND'
      });
    } else {
      result.isDeleted = true;
      await result.save();
      res.send(result)
    }
  } catch (error) {
    res.status(404).send({
      message: 'ID NOT FOUND'
    });
  }
})

module.exports = router;
