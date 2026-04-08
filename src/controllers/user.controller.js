const { z } = require('zod');
const userService = require('../services/user.service');
const { success } = require('../utils/response');

const updateMeSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().min(8).max(30).optional(),
});

async function updateMe(req, res, next) {
  try {
    const body = updateMeSchema.parse(req.body);
    const user = await userService.updateMe(req.auth.userId, body);
    return success(res, 'Perfil atualizado com sucesso', { user });
  } catch (e) {
    return next(e);
  }
}

module.exports = { updateMe };

