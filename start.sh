#!/bin/bash
echo "Instalando dependencias..."
npm install
echo ""
echo "Iniciando servidor..."
xdg-open http://localhost:7939 &
npm start
