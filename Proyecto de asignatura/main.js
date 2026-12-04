import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';


// 1. CONFIGURACIÓN INICIAL DE ESCENA

const canvas = document.getElementById('canvass');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1120);
scene.fog = new THREE.FogExp2(0x0b1120, 0.012);

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.set(0, 3.2, 12);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxPolarAngle = Math.PI / 2 - 0.05;
controls.target.set(0, 2.2, 0);


// 2. ILUMINACIÓN Y CAMPUS BASE

const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
dirLight.position.set(15, 25, 18);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.near = 0.5;
dirLight.shadow.camera.far = 70;
const d = 25;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

// Suelo general del campus
const campusFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })
);
campusFloor.rotation.x = -Math.PI / 2;
campusFloor.receiveShadow = true;
scene.add(campusFloor);

// Muro trasero perimetral
const muroPerimetral = new THREE.Mesh(
    new THREE.BoxGeometry(50, 6, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x8c6d53, roughness: 0.9 })
);
muroPerimetral.position.set(0, 3, -18);
muroPerimetral.receiveShadow = true;
scene.add(muroPerimetral);

const interactiveObjects = [];


// 3. TÓTEM CENTRAL: FICHA TÉCNICA CON LOGOS

const canvasFicha = document.createElement('canvas');
canvasFicha.width = 1024;
canvasFicha.height = 1024;
const ctx = canvasFicha.getContext('2d');

function dibujarBaseFicha() {
    ctx.fillStyle = '#3b4d6b';
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 18;
    ctx.strokeRect(24, 24, 976, 976);

    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 44px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FICHA TÉCNICA DEL PROYECTO', 512, 310);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '32px "Segoe UI", sans-serif';
    ctx.fillText('Asignatura: Graficación', 512, 420);
    ctx.fillText('Alumno(s): Pech Colli Gilbert Brayan', 512, 505);
    ctx.fillText('Carrera: Ing. en Sistemas Computacionales', 512, 590);
    ctx.fillText('Semestre y Grupo: 3° Semestre - Grupo B', 512, 675);
    ctx.fillText('Docente: MTI. Paloma Gongora Sabido', 512, 760);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'italic 24px "Segoe UI", sans-serif';
    ctx.fillText('Haz clic en esta placa para más información', 512, 900);
}

dibujarBaseFicha();

const texturaFicha = new THREE.CanvasTexture(canvasFicha);
texturaFicha.colorSpace = THREE.SRGBColorSpace;

const logoInst = new Image();
logoInst.src = './img/logo_institucion.jpg';
logoInst.onload = () => {
    ctx.drawImage(logoInst, 75, 60, 165, 165);
    texturaFicha.needsUpdate = true;
};

const logoCarr = new Image();
logoCarr.src = './img/logo_carrera.jpg';
logoCarr.onload = () => {
    ctx.drawImage(logoCarr, 784, 60, 165, 165);
    texturaFicha.needsUpdate = true;
};

const totemGroup = new THREE.Group();
const frameMesh = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 4.4, 0.25),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.6 })
);
frameMesh.position.y = 2.4;
frameMesh.castShadow = true;
totemGroup.add(frameMesh);

const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.1, 4.1),
    new THREE.MeshBasicMaterial({ map: texturaFicha })
);
screenMesh.position.set(0, 2.4, 0.14);
screenMesh.userData = {
    title: 'EVI 3D - Campus Tecnológico',
    desc: 'Entorno Virtual Interactivo desarrollado en Three.js para la asignatura de Graficación. Integra modelado procedural, texturas dinámicas en Canvas, iluminación con sombras y modelos externos GLB.'
};
interactiveObjects.push(screenMesh);
totemGroup.add(screenMesh);

const baseTotem = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.25, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
);
baseTotem.position.y = 0.125;
baseTotem.receiveShadow = true;
totemGroup.add(baseTotem);

scene.add(totemGroup);


// 4. FUNCIÓN DE LETREROS Y ESTRUCTURA DE AULAS

function crearLetreroAula(texto) {
    const cnv = document.createElement('canvas');
    cnv.width = 1024;
    cnv.height = 220;
    const c = cnv.getContext('2d');

    c.fillStyle = 'rgba(15, 23, 42, 0.9)';
    c.fillRect(0, 0, 1024, 220);
    c.strokeStyle = '#38bdf8';
    c.lineWidth = 10;
    c.strokeRect(8, 8, 1008, 204);

    c.fillStyle = '#e2e8f0';
    c.font = 'bold 46px "Segoe UI", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(texto, 512, 110);

    const tex = new THREE.CanvasTexture(cnv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(
        new THREE.PlaneGeometry(6.2, 1.3),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
}

function crearEstructuraAula(titulo) {
    const grupo = new THREE.Group();

    const matPared = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.7 });
    const matMarco = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
    const matCristal = new THREE.MeshPhysicalMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.28,
        roughness: 0.1,
        metalness: 0.1
    });

    const piso = new THREE.Mesh(new THREE.BoxGeometry(10, 0.08, 10), new THREE.MeshStandardMaterial({ color: 0x475569 }));
    piso.position.y = 0.04;
    piso.receiveShadow = true;
    grupo.add(piso);

    const paredTrasera = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 0.25), matPared);
    paredTrasera.position.set(0, 2.1, -4.9);
    paredTrasera.castShadow = true;
    paredTrasera.receiveShadow = true;
    grupo.add(paredTrasera);

    const paredIzq = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.2, 10), matPared);
    paredIzq.position.set(-4.9, 2.1, 0);
    paredIzq.castShadow = true;
    grupo.add(paredIzq);

    const paredDer = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.2, 10), matPared);
    paredDer.position.set(4.9, 2.1, 0);
    paredDer.castShadow = true;
    grupo.add(paredDer);

    const mureteIzq = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.0, 0.25), matPared);
    mureteIzq.position.set(-3.15, 0.5, 4.9);
    grupo.add(mureteIzq);

    const cristalIzq = new THREE.Mesh(new THREE.BoxGeometry(3.5, 3.0, 0.08), matCristal);
    cristalIzq.position.set(-3.15, 2.5, 4.9);
    grupo.add(cristalIzq);

    const mureteDer = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.0, 0.25), matPared);
    mureteDer.position.set(3.15, 0.5, 4.9);
    grupo.add(mureteDer);

    const cristalDer = new THREE.Mesh(new THREE.BoxGeometry(3.5, 3.0, 0.08), matCristal);
    cristalDer.position.set(3.15, 2.5, 4.9);
    grupo.add(cristalDer);

    const techo = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.35, 10.4), matMarco);
    techo.position.y = 4.25;
    techo.castShadow = true;
    grupo.add(techo);

    const letrero = crearLetreroAula(titulo);
    letrero.position.set(0, 5.1, 4.95);
    grupo.add(letrero);

    return grupo;
}


// 5. AULA 01: LAB. SOFTWARE (IZQUIERDA)

const aula1 = crearEstructuraAula('AULA 01 - LAB. SOFTWARE');
aula1.position.set(-12, 0, -4);

const pizarron1 = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 1.9, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 })
);
pizarron1.position.set(0, 2.3, -4.72);
aula1.add(pizarron1);

for (let fila = 0; fila < 2; fila++) {
    for (let col = 0; col < 2; col++) {
        const escritorio = new THREE.Group();
        escritorio.position.set(-2.2 + col * 4.4, 0.08, -1.8 + fila * 3.0);

        const tablero = new THREE.Mesh(
            new THREE.BoxGeometry(2.8, 0.1, 1.2),
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
        );
        tablero.position.y = 0.78;
        tablero.castShadow = true;
        escritorio.add(tablero);

        [-1.25, 1.25].forEach((px) => {
            const pata = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, 0.78, 1.0),
                new THREE.MeshStandardMaterial({ color: 0x1e293b })
            );
            pata.position.set(px, 0.39, 0);
            escritorio.add(pata);
        });

        [-0.65, 0.65].forEach((mx) => {
            const monitor = new THREE.Mesh(
                new THREE.BoxGeometry(0.75, 0.5, 0.06),
                new THREE.MeshStandardMaterial({ color: 0x0f172a })
            );
            monitor.position.set(mx, 1.15, -0.15);
            escritorio.add(monitor);

            const pantalla = new THREE.Mesh(
                new THREE.PlaneGeometry(0.68, 0.42),
                new THREE.MeshBasicMaterial({ color: 0x0284c7 })
            );
            pantalla.position.set(mx, 1.15, -0.11);
            pantalla.userData = {
                title: 'Estación de Desarrollo de Software',
                desc: 'Equipo de cómputo equipado para programación gráfica en WebGL, modelado 3D y desarrollo de software.'
            };
            interactiveObjects.push(pantalla);
            escritorio.add(pantalla);

            const cpu = new THREE.Mesh(
                new THREE.BoxGeometry(0.24, 0.48, 0.45),
                new THREE.MeshStandardMaterial({ color: 0x1e293b })
            );
            cpu.position.set(mx + 0.48, 1.07, -0.1);
            escritorio.add(cpu);
        });

        aula1.add(escritorio);
    }
}
scene.add(aula1);


// 6. AULA 02: TALLER IoT Y ROBÓTICA

const aula2 = crearEstructuraAula('AULA 02 - TALLER IoT Y ROBÓTICA');
aula2.position.set(0, 0, -11);

// Pizarrón 
const pizarron2 = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 1.9, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 })
);
pizarron2.position.set(0, 2.35, -4.72);
aula2.add(pizarron2);

// Pista de seguridad y trayectoria para robot móvil 
const pistaSuelo = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 2.85, 48),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
);
pistaSuelo.rotation.x = -Math.PI / 2;
pistaSuelo.position.set(0, 0.09, 0.4);
aula2.add(pistaSuelo);

// Isla central de manufactura robótica
const mesaRobot = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.6, 0.85, 32),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 })
);
mesaRobot.position.set(0, 0.505, 0.4);
mesaRobot.castShadow = true;
mesaRobot.receiveShadow = true;
aula2.add(mesaRobot);

const anilloMesa = new THREE.Mesh(
    new THREE.TorusGeometry(1.46, 0.04, 12, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
);
anilloMesa.rotation.x = Math.PI / 2;
anilloMesa.position.set(0, 0.93, 0.4);
aula2.add(anilloMesa);

// Brazo robótico articulado de 3 ejes + pinza + láser
const brazoRobot = new THREE.Group();
brazoRobot.position.set(0, 0.93, 0.4);

const infoBrazo = {
    title: 'Brazo Robótico Industrial de 3 Ejes',
    desc: 'Manipulador cinemático articulado mediante jerarquías THREE.Group con servomotores, pinza de precisión y sensor láser para ensamblaje automatizado.'
};

const baseBrazo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.58, 0.3, 24),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.3 })
);
baseBrazo.position.y = 0.15;
baseBrazo.castShadow = true;
baseBrazo.userData = infoBrazo;
interactiveObjects.push(baseBrazo);
brazoRobot.add(baseBrazo);

const hombroGroup = new THREE.Group();
hombroGroup.position.set(0, 0.32, 0);
brazoRobot.add(hombroGroup);

const juntaHombro = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7 })
);
hombroGroup.add(juntaHombro);

const eslabon1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 1.25, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.4, roughness: 0.3 })
);
eslabon1.position.set(0, 0.62, 0);
eslabon1.castShadow = true;
eslabon1.userData = infoBrazo;
interactiveObjects.push(eslabon1);
hombroGroup.add(eslabon1);

const codoGroup = new THREE.Group();
codoGroup.position.set(0, 1.25, 0);
hombroGroup.add(codoGroup);

const juntaCodo = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 })
);
codoGroup.add(juntaCodo);

const eslabon2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.05, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.5, roughness: 0.3 })
);
eslabon2.position.set(0, 0.52, 0);
eslabon2.castShadow = true;
eslabon2.userData = infoBrazo;
interactiveObjects.push(eslabon2);
codoGroup.add(eslabon2);

const pinzaBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.12, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x0f172a })
);
pinzaBase.position.set(0, 1.08, 0);
codoGroup.add(pinzaBase);

[-0.12, 0.12].forEach((dx) => {
    const dedo = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.24, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b })
    );
    dedo.position.set(dx, 1.24, 0);
    codoGroup.add(dedo);
});

const hazLaser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.55, 8),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
);
hazLaser.position.set(0, 1.48, 0);
codoGroup.add(hazLaser);

aula2.add(brazoRobot);

// Robot móvil 
const agvGroup = new THREE.Group();
const infoAGV = {
    title: 'Robot Móvil Autónomo (AGV - IoT)',
    desc: 'Vehículo guiado automáticamente con sensores LiDAR ultrasónicos, tracción diferencial y comunicación inalámbrica MQTT para logística inteligente.'
};

const chasisAGV = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.26, 0.95),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.5 })
);
chasisAGV.position.y = 0.22;
chasisAGV.castShadow = true;
chasisAGV.userData = infoAGV;
interactiveObjects.push(chasisAGV);
agvGroup.add(chasisAGV);

const torretaLidar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.14, 16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x22d3ee, emissiveIntensity: 0.7 })
);
torretaLidar.position.set(0, 0.42, 0.2);
torretaLidar.userData = infoAGV;
interactiveObjects.push(torretaLidar);
agvGroup.add(torretaLidar);

[
    [-0.4, 0.14, 0.3],
    [0.4, 0.14, 0.3],
    [-0.4, 0.14, -0.3],
    [0.4, 0.14, -0.3]
].forEach(([wx, wy, wz]) => {
    const rueda = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    rueda.rotation.z = Math.PI / 2;
    rueda.position.set(wx, wy, wz);
    agvGroup.add(rueda);
});

aula2.add(agvGroup);

// Dos bancos laterales de electrónica con protoboards y osciloscopios
[-3.85, 3.85].forEach((sideX, idx) => {
    const banco = new THREE.Group();
    banco.position.set(sideX, 0.08, -1.2);

    const mesa = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.1, 4.2),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
    );
    mesa.position.y = 0.8;
    mesa.castShadow = true;
    banco.add(mesa);

    [-1.8, 1.8].forEach((pz) => {
        const pata = new THREE.Mesh(
            new THREE.BoxGeometry(1.2, 0.8, 0.1),
            new THREE.MeshStandardMaterial({ color: 0x0f172a })
        );
        pata.position.set(0, 0.4, pz);
        banco.add(pata);
    });

    [-1.1, 1.1].forEach((dz) => {
        const placa = new THREE.Mesh(
            new THREE.BoxGeometry(0.45, 0.05, 0.65),
            new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.4 })
        );
        placa.position.set(idx === 0 ? 0.15 : -0.15, 0.88, dz);
        banco.add(placa);

        const osciloscopio = new THREE.Mesh(
            new THREE.BoxGeometry(0.45, 0.42, 0.55),
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
        );
        osciloscopio.position.set(idx === 0 ? -0.32 : 0.32, 1.06, dz);
        banco.add(osciloscopio);

        const visor = new THREE.Mesh(
            new THREE.PlaneGeometry(0.32, 0.24),
            new THREE.MeshBasicMaterial({ color: 0x22c55e })
        );
        visor.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        visor.position.set(idx === 0 ? -0.09 : 0.09, 1.08, dz);
        banco.add(visor);
    });

    aula2.add(banco);
});

scene.add(aula2);


// 7. AULA 03: CENTRO DE DATOS (DERECHA)

const aula3 = crearEstructuraAula('AULA 03 - CENTRO DE DATOS');
aula3.position.set(12, 0, -4);

for (let i = 0; i < 3; i++) {
    const rack = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 2.8, 1.15),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.7 })
    );
    rack.position.set(-2.4 + i * 2.4, 1.48, -2.2);
    rack.castShadow = true;
    aula3.add(rack);

    for (let led = 0; led < 6; led++) {
        const luz = new THREE.Mesh(
            new THREE.BoxGeometry(0.65, 0.06, 0.04),
            new THREE.MeshBasicMaterial({ color: led % 2 === 0 ? 0x22c55e : 0x38bdf8 })
        );
        luz.position.set(-2.4 + i * 2.4, 0.65 + led * 0.38, -1.6);
        aula3.add(luz);
    }
}

const nodoRed = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.85, 1),
    new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        wireframe: true,
        emissive: 0x0891b2,
        emissiveIntensity: 0.8
    })
);
nodoRed.position.set(0, 1.8, 1.5);
nodoRed.userData = {
    title: 'Nodo de Ciberseguridad y Redes',
    desc: 'Monitoreo topológico de tráfico de red, clúster de servidores de alto rendimiento y seguridad informática.'
};
interactiveObjects.push(nodoRed);
aula3.add(nodoRed);

scene.add(aula3);


// 8. MODELO 3D EXTERNO (GLTFLoader)

const gltfLoader = new GLTFLoader();
gltfLoader.load(
    './models/modelo_ligero.glb',
    (gltf) => {
        const modelo = gltf.scene;

        const box = new THREE.Box3().setFromObject(modelo);
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const escala = 1.4 / (maxDim || 1);
        modelo.scale.setScalar(escala);

        const boxEscalado = new THREE.Box3().setFromObject(modelo);
        const center = boxEscalado.getCenter(new THREE.Vector3());

        modelo.position.set(
            -12 - center.x,
            0.08 - boxEscalado.min.y,
            2.4 - center.z
        );

        modelo.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                child.userData = {
                    title: 'Modelo 3D Externo (glTF / GLB)',
                    desc: 'Activo 3D cargado dinámicamente mediante GLTFLoader integrado en el entorno del Laboratorio de Software.'
                };
                interactiveObjects.push(child);
            }
        });

        scene.add(modelo);
    },
    undefined,
    (error) => {
        console.error('Error al cargar modelo_ligero.glb:', error);
    }
);


// 9. INTERACCIÓN CON OBJETOS (RAYCASTER)

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const infoCard = document.getElementById('info-card');
const cardTitle = document.getElementById('card-title');
const cardDesc = document.getElementById('card-desc');
const closeCardBtn = document.getElementById('close-card');

if (closeCardBtn && infoCard) {
    closeCardBtn.addEventListener('click', () => {
        infoCard.style.display = 'none';
    });
}

window.addEventListener('click', (event) => {
    if (event.target !== renderer.domElement) return;

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(interactiveObjects, false);

    if (intersects.length > 0 && infoCard) {
        const data = intersects[0].object.userData;
        if (data && data.title) {
            cardTitle.textContent = data.title;
            cardDesc.textContent = data.desc;
            infoCard.style.display = 'block';
        }
    }
});


// 10. NAVEGACIÓN DUAL (LIBRE Y ESTACIONES)

let guidedMode = false;
let currentStation = 0;

const stations = [
    { pos: new THREE.Vector3(0, 2.7, 7.2), target: new THREE.Vector3(0, 2.4, 0) },        // 0: Ficha Técnica
    { pos: new THREE.Vector3(-12, 2.8, 5.5), target: new THREE.Vector3(-12, 1.8, -4) },   // 1: Lab. Software
    { pos: new THREE.Vector3(0, 2.8, -3.2), target: new THREE.Vector3(0, 1.8, -11) },     // 2: Taller IoT
    { pos: new THREE.Vector3(12, 2.8, 5.5), target: new THREE.Vector3(12, 1.8, -4) }      // 3: Centro de Datos
];

const btnFree = document.getElementById('btn-free');
const stationButtons = document.querySelectorAll('.btn-nav[data-station]');

function setActiveButton(activeBtn) {
    document.querySelectorAll('.btn-nav').forEach((btn) => btn.classList.remove('active'));
    if (activeBtn) activeBtn.classList.add('active');
}

if (btnFree) {
    btnFree.addEventListener('click', () => {
        guidedMode = false;
        setActiveButton(btnFree);
    });
}

stationButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-station'));
        if (!Number.isNaN(idx) && stations[idx]) {
            currentStation = idx;
            guidedMode = true;
            setActiveButton(btn);
        }
    });
});

const keys = { w: false, a: false, s: false, d: false };
window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k in keys) {
        keys[k] = true;
        if (guidedMode) {
            guidedMode = false;
            setActiveButton(btnFree);
        }
    }
});
window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k in keys) keys[k] = false;
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});


// 11. BUCLE DE ANIMACIÓN

function animar() {
    requestAnimationFrame(animar);

    const t = Date.now() * 0.001;

    // Aula 03: Holograma de red
    nodoRed.rotation.y += 0.015;
    nodoRed.rotation.x += 0.008;

    // Aula 02: Cinemática articulada del brazo robótico (3 ejes)
    brazoRobot.rotation.y = Math.sin(t * 0.9) * 0.85;
    hombroGroup.rotation.z = Math.sin(t * 1.4) * 0.25;
    codoGroup.rotation.z = -0.55 + Math.cos(t * 1.8) * 0.35;

    // Aula 02: Patrullaje orbital del robot móvil AGV
    const radioAGV = 2.72;
    const anguloAGV = t * 0.75;
    agvGroup.position.set(
        Math.cos(anguloAGV) * radioAGV,
        0.08,
        0.4 + Math.sin(anguloAGV) * radioAGV
    );
    agvGroup.rotation.y = -anguloAGV;

    if (guidedMode && stations[currentStation]) {
        const dest = stations[currentStation];
        camera.position.lerp(dest.pos, 0.05);
        controls.target.lerp(dest.target, 0.05);
    } else {
        const speed = 0.14;
        const forward = new THREE.Vector3();
        camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();
        const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();

        if (keys.w) {
            camera.position.addScaledVector(forward, speed);
            controls.target.addScaledVector(forward, speed);
        }
        if (keys.s) {
            camera.position.addScaledVector(forward, -speed);
            controls.target.addScaledVector(forward, -speed);
        }
        if (keys.a) {
            camera.position.addScaledVector(right, -speed);
            controls.target.addScaledVector(right, -speed);
        }
        if (keys.d) {
            camera.position.addScaledVector(right, speed);
            controls.target.addScaledVector(right, speed);
        }
    }

    controls.update();
    renderer.render(scene, camera);
}

animar();