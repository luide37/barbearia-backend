function success(res, message, data, status = 200) {
  return res.status(status).json({
    success: true,
    message: message || 'OK',
    data: data ?? null,
  });
}

function error(res, message, status = 400, data) {
  return res.status(status).json({
    success: false,
    message: message || 'Erro',
    data: data ?? null,
  });
}

module.exports = { success, error };

