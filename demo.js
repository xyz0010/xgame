const config = {
    type: Phaser.AUTO, // 切回 AUTO (WebGL)，因为图片已经切分，不再超限
    width: 800,
    height: 600,
    backgroundColor: '#f1edd4',
    pixelArt: false, // 关闭像素艺术模式，使用平滑渲染 (Linear Filtering) 减少锯齿白边
    render: {
        antialias: true, // 开启抗锯齿
        roundPixels: false, // 关闭像素取整，使移动更平滑
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 }, // 关闭重力，恢复四方向移动
            debug: false// 开启调试模式，显示碰撞框
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

const game = new Phaser.Game(config);

function preload ()
{
    // 加载序列帧图片
    // 图片总尺寸: 7680 x 190
    // 常见的帧数和对应宽度：
    // 30 帧 -> 7680 / 30 = 256 (当前使用)
    // 40 帧 -> 7680 / 40 = 192
    // 60 帧 -> 7680 / 60 = 128
    // 24 帧 -> 7680 / 24 = 320
    // 如果动画看起来"切帧"（显示了半个身子），请告诉我，我们调整 frameWidth。
    this.load.spritesheet('player_run', 'assets/player.png', { 
        frameWidth: 256, 
        frameHeight: 190 
    });

    // 加载待机（静止）动画
    // 假设待机动画也是 7680x190 (30帧)
    this.load.spritesheet('player_idle', 'assets/player_j.png', { 
        frameWidth: 256, 
        frameHeight: 190 
    });

    // 加载跳跃动画
    // 图片尺寸: 512x190
    // 假设也是宽度 256，那么包含 512/256 = 2 帧
    this.load.spritesheet('player_jump', 'assets/player_jump.png', { 
        frameWidth: 256, 
        frameHeight: 190 
    });

    // 加载增强状态动画 (player_dj)
    // 尺寸: 3230 x 190
    // 猜测 frameWidth = 190 (因为 3230 / 190 = 17 帧，正好是整数)
    this.load.spritesheet('player_powerup', 'assets/player_dj.png', { 
        frameWidth: 190, 
        frameHeight: 190 
    });

    // 加载攻击动画 (player_att)
    // 尺寸: 3420 x 190
    // frameWidth = 190 (3420 / 190 = 18 帧)
    this.load.spritesheet('player_attack', 'assets/player_att.png', { 
        frameWidth: 190, 
        frameHeight: 190 
    });

    // 加载闪电素材
    // 尺寸: 2660 x 190
    // 猜测 frameWidth = 190 (2660 / 190 = 14 帧)
    this.load.spritesheet('lightning', 'assets/lightning.png', {
        frameWidth: 190,
        frameHeight: 190
    });

    // 加载被击中(触电)动画 - 第一部分
    // 原图 18432 切分为两张，每张理论宽度 9216 (36帧)
    // 用户反馈宽度 9616，按 256 切分取整即可
    this.load.spritesheet('player_hit_1', 'assets/player_light.png', { 
        frameWidth: 256, 
        frameHeight: 190 
    });

    // 加载被击中(触电)动画 - 第二部分
    this.load.spritesheet('player_hit_2', 'assets/player_light2.png', { 
        frameWidth: 256, 
        frameHeight: 190 
    });

    // 加载乌云素材
    // 尺寸: 6144 x 190
    // 6144 / 192 = 32 帧 (假设帧宽192)
    this.load.spritesheet('cloud', 'assets/cloud.png', {
        frameWidth: 256,
        frameHeight: 190
    });

    // 加载汽车素材
    // 尺寸: 5952 x 140
    // 假设 24 帧 -> 5952 / 24 = 248
    this.load.spritesheet('car_anim', 'assets/car.png', {
        frameWidth: 248,
        frameHeight: 140
    });

    // 加载被车撞倒的动画 (player_down)
    // 尺寸: 5120 x 190
    // 假设 frameWidth = 256 (5120 / 256 = 20 帧)
    this.load.spritesheet('player_down', 'assets/player_down.png', {
        frameWidth: 256,
        frameHeight: 190
    });

    // 加载撞击特效 (boom)
    // 尺寸: 2816 x 190
    // 2816 / 256 = 11 帧
    this.load.spritesheet('boom', 'assets/boom.png', {
        frameWidth: 256,
        frameHeight: 190 
    });

    // 加载背景场景
    // 尺寸: 7759 x 1120
    this.load.image('bg_scene', 'assets/scene.jpg');

    // 加载UI资源
    this.load.image('progress_bar', 'assets/progress_bar.png');
    this.load.image('head', 'assets/head.png');
    
    // 加载咖啡道具 (2538 x 190)
    // 假设 frameWidth = 141 (2538 / 18 = 141)
    this.load.spritesheet('coffee', 'assets/coffee.png', { frameWidth: 141, frameHeight: 190 });
    this.load.image('hp', 'assets/hp.png'); // 加载血量图标
}

function create ()
{
    // 创建循环背景
    // 使用 tileSprite 来实现无缝滚动
    // 宽度设为游戏宽度，高度设为游戏高度 (或者按比例缩放)
    // 原始尺寸 7759x1120，游戏尺寸 800x600
    // 我们需要缩放背景以适应屏幕高度，或者保持原始比例
    // 这里先简单创建一个 tileSprite
    this.bg = this.add.tileSprite(400, 300, 800, 600, 'bg_scene');
    
    // 调整背景的缩放比例以适应屏幕高度
    // 600 / 1120 ≈ 0.53
    // 但 tileSprite 的缩放比较特殊，最好是直接设置 tileScale
    // 让背景填满高度
    const scale = 800 / 1120;
    this.bg.setTileScale(scale, scale);
    
    // 由于 tileScale 缩小了图片，我们需要调整 tileSprite 的 width/height 以覆盖全屏
    // 实际显示的宽度 = width * scale
    // 所以我们需要设置 width = 800 / scale
    this.bg.setSize(800 / scale, 600 / scale);
    
    // 关键修复：确保 tileSprite 固定在屏幕上，而不是随摄像机移动
    this.bg.setScrollFactor(0); 
    this.bg.setDepth(-100); // 确保背景在最底层
    // 或者，如果 tileSprite 是添加在场景里的，默认会随 cam 移动。
    // 如果我们希望它作为"无限背景"，通常 setScrollFactor(0) 是对的，然后我们在 update 里手动修改 tilePosition。
    // 这样无论 cam 怎么动，背景本身位置不动，只是内容在滚动。
    
    // 另外，确保原点居中，和 add.tileSprite 的 x,y 对应
    this.bg.setOrigin(0.5, 0.5);

    // 创建跑动动画
    this.anims.create({
        key: 'run',
        frames: this.anims.generateFrameNumbers('player_run'), 
        frameRate: 20, 
        repeat: -1
    });

    // 创建待机动画
    this.anims.create({
        key: 'idle',
        frames: this.anims.generateFrameNumbers('player_idle'), 
        frameRate: 15, 
        repeat: -1
    });

    // 创建跳跃动画
    this.anims.create({
        key: 'jump',
        frames: this.anims.generateFrameNumbers('player_jump'), 
        frameRate: 10, 
        repeat: -1
    });

    // 创建增强状态动画
    this.anims.create({
        key: 'powerup_idle',
        frames: this.anims.generateFrameNumbers('player_powerup'), 
        frameRate: 15, 
        repeat: -1
    });

    // 创建增强状态动画 (待机 & 跑动共用)
    this.anims.create({
        key: 'powerup_run', // 增强版跑动
        frames: this.anims.generateFrameNumbers('player_powerup'), 
        frameRate: 35, // 跑动快一点
        repeat: -1
    });

    // 创建攻击动画
    this.anims.create({
        key: 'attack',
        frames: this.anims.generateFrameNumbers('player_attack'),
        frameRate: 24, // 18帧，大概播放0.75秒
        repeat: 0
    });

    // 创建闪电动画
    this.anims.create({
        key: 'lightning_strike',
        frames: this.anims.generateFrameNumbers('lightning'),
        frameRate: 20,
        repeat: 0 // 只播放一次
    });

    // 创建被击中动画 (合并两部分)
    const hitFrames1 = this.anims.generateFrameNumbers('player_hit_1');
    const hitFrames2 = this.anims.generateFrameNumbers('player_hit_2');
    
    this.anims.create({
        key: 'hit',
        frames: hitFrames1.concat(hitFrames2),
        frameRate: 15,
        repeat: 0 // 只播放一次
    });

    // 创建乌云动画 (循环播放，作为环境背景)
    this.anims.create({
        key: 'cloud_storm',
        frames: this.anims.generateFrameNumbers('cloud'),
        frameRate: 8, // 降低帧率，让动作更缓慢持久
        yoyo: true,   // 播放完后倒放回第一帧，解决收尾不一致问题
        repeat: -1    // 无限循环
    });

    // 创建汽车动画
    this.anims.create({
        key: 'car_run',
        frames: this.anims.generateFrameNumbers('car_anim'),
        frameRate: 24,
        repeat: -1
    });

    // 创建被车撞倒动画
    this.anims.create({
        key: 'down',
        frames: this.anims.generateFrameNumbers('player_down'),
        frameRate: 20,
        repeat: 0 // 只播放一次
    });

    // 创建撞击特效动画
    this.anims.create({
        key: 'boom_anim',
        frames: this.anims.generateFrameNumbers('boom'),
        frameRate: 20,
        repeat: 0,
        hideOnComplete: true
    });

    // 创建咖啡动画
    this.anims.create({
        key: 'coffee_spin',
        frames: this.anims.generateFrameNumbers('coffee'),
        frameRate: 20,
        repeat: -1
    });

    // 添加角色到屏幕中心 (使用 physics.add)
    const player = this.physics.add.sprite(400, 300, 'player_idle');
    player.setCollideWorldBounds(true); // 防止跑出屏幕
    player.setScale(1); 
    
    // 调整碰撞判定区域 (Hitbox)
    // 原图宽256，可能包含很多空白。我们手动设置一个小一点的区域。
    // --- [COLLISION] --- 人物碰撞框设置
    // 可以在这里调整人物的碰撞区域
    // setSize(width, height): 碰撞框的宽和高
    // setOffset(x, y): 碰撞框相对于图片的偏移量
    player.body.setSize(80, 100);
    player.body.setOffset(80, 55); // (256 - 80) / 2 = 88, (190 - 150) = 40 (底部对齐)

    player.play('idle');
    
    // 创建咖啡道具 (替换原来的小球)
    // 初始位置 600, 300
    const coffee = this.physics.add.sprite(600, 300, 'coffee');
    coffee.play('coffee_spin');
    coffee.setScale(0.4); // 缩放一下，原图 190 太大了
    coffee.setAngle(15); // 旋转15度
    // 调整判定框 (稍微小一点)
    // --- [COLLISION] --- 咖啡碰撞框设置
    // setCircle(radius, offsetX, offsetY): 设置为圆形碰撞框
    coffee.body.setCircle(50, 20, 45); // 半径50，偏移 (20, 45) 居中

    // 定义咖啡浮动动画
    const startCoffeeFloating = () => {
        this.tweens.killTweensOf(coffee); // 防止重复添加
        this.tweens.add({
            targets: coffee,
            y: '+=10', // 上下浮动
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    };
    startCoffeeFloating();
    
    // 添加说明文字 (下移以腾出位置给血条)
    this.add.text(20, 60, 'AI2D动效 Demo', { fontSize: '32px', fill: '#ffffff' }).setScrollFactor(0);
 

    // --- 血量系统 ---
    this.maxHp = 3;
    this.currentHp = 3;
    this.hpIcons = [];

    // 在左上角显示3个血量图标
    for (let i = 0; i < 3; i++) {
        const hpIcon = this.add.image(40 + i * 52, 30, 'hp'); // 间隔35像素
        hpIcon.setScrollFactor(0);
        hpIcon.setScale(0.4); // 0.5 -> 0.3
        hpIcon.setDepth(10000); // 确保在最上层
        this.hpIcons.push(hpIcon);
    }

    // 初始化键盘输入
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keyZ = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.player = player; 
    this.isPoweredUp = false; // 记录是否增强
    this.isAttacking = false; // 记录是否正在攻击
    this.debugInvincible = false; // 调试模式：无敌状态

    // 设置摄像机跟随角色
    this.cameras.main.startFollow(player);
    // 设置世界边界，让角色可以跑很远 (比如宽 5000)
    // 注意：如果我们希望"无缝滚动"，其实不需要很大的世界边界，
    // 因为背景是 TileSprite 固定在屏幕上的 (scrollFactor: 0)。
    // 角色其实可以在一个有限的空间里跑，或者我们让角色在屏幕中间不动，
    // 只是播放跑动动画 + 背景滚动 + 障碍物移动？
    // 
    // 但目前的逻辑是：角色有 velocityX，在世界坐标中真实移动。
    // 背景是通过 cursors 移动来模拟滚动的。
    // 如果角色一直跑，跑到了 worldBounds 的边缘 (5000)，就会停下。
    // 而背景 (TileSprite) 是依附于摄像机的 (scrollFactor: 0)，
    // 所以只要摄像机还跟着人，背景就会一直在屏幕上。
    // 问题在于：当角色到达 worldBounds 边缘时，摄像机也会停在边缘，
    // 此时角色可能还在跑（如果 worldBounds 允许），或者撞墙停下。
    // 
    // 如果用户说"跑到最右边场景的时候镜头没跟上"，
    // 可能是因为 cameras.main.setBounds 限制了镜头移动范围，
    // 或者 physics.world.setBounds 限制了角色移动。
    // 
    // 既然是 Runner 游戏，通常不需要物理世界的边界，或者边界非常大（无限）。
    // 让我们把边界设得非常大，或者干脆移除摄像机边界限制。
    this.physics.world.setBounds(0, 0, 100000, 600); // 扩大物理世界
    this.cameras.main.setBounds(0, 0, 100000, 600); // 扩大摄像机边界
    
    // 背景色
    this.cameras.main.setBackgroundColor('#f1edd4');

    // 检测重叠
    this.physics.add.overlap(player, coffee, (player, coffee) => {
        // 隐藏并关闭物理检测
        coffee.setVisible(false);
        coffee.body.enable = false;
        this.tweens.killTweensOf(coffee); // 停止浮动动画
        
        this.isPoweredUp = true; // 开启增强状态

        // 3秒后恢复正常状态
        this.time.delayedCall(3000, () => {
            this.isPoweredUp = false;
        });

        // 4秒后咖啡在随机位置重生，方便再次测试
        this.time.delayedCall(4000, () => {
            // 在玩家前方随机位置生成，且在可移动的垂直范围内 (180 - 480)
            const newX = player.x + Phaser.Math.Between(400, 800);
            const newY = Phaser.Math.Between(180, 480);
            
            // 手动恢复显示并重置物理位置
            coffee.setVisible(true);
            coffee.body.enable = true;
            coffee.body.reset(newX, newY);
            coffee.play('coffee_spin'); // 确保动画继续播放
            startCoffeeFloating(); // 重新开始浮动
        });
    });
    // 创建乌云组 (纯视觉，不需要物理碰撞)
    this.clouds = this.add.group();

    // 初始生成几朵乌云
    for (let i = 0; i < 5; i++) {
        const x = Phaser.Math.Between(0, 800);
        const y = Phaser.Math.Between(20, 100);
        const cloud = this.add.sprite(x, y, 'cloud');
        cloud.play('cloud_storm');
        cloud.setDepth(10);
        cloud.setScale(Phaser.Math.FloatBetween(0.8, 1.5));
        this.clouds.add(cloud);
    }

    // 定时生成乌云 (和汽车一样，提前在画面外生成)
    this.time.addEvent({
        delay: 2000, // 每2秒生成一朵
        callback: () => {
            const cam = this.cameras.main;
            
            // 1. 清理跑出屏幕左侧太远的乌云
            this.clouds.children.each(cloud => {
                if (cloud.x < cam.scrollX - 300) {
                    cloud.destroy();
                }
            });

            // 2. 在屏幕右侧外生成乌云
            const spawnX = Phaser.Math.Between(
                cam.scrollX + cam.width + 100, 
                cam.scrollX + cam.width + 400
            );
            const spawnY = Phaser.Math.Between(20, 100);
            
            const cloud = this.add.sprite(spawnX, spawnY, 'cloud');
            cloud.play('cloud_storm');
            cloud.setDepth(10);
            cloud.setScale(Phaser.Math.FloatBetween(0.8, 1.5));
            this.clouds.add(cloud);
        },
        loop: true
    });

    // --- 闪电逻辑 ---
    // 创建闪电组 (物理组，用于检测碰撞)
    this.lightnings = this.physics.add.group();

    // 定时生成闪电 (每2秒，随机挑一朵云)
    this.time.addEvent({
        delay: 2000,
        callback: () => {
            const cam = this.cameras.main;
            
            // 筛选出当前视野内的乌云
            const visibleClouds = this.clouds.getChildren().filter(c => 
                c.active && 
                c.x > cam.scrollX && 
                c.x < cam.scrollX + cam.width
            );

            // 如果视野内有云，随机挑一个劈下闪电
            if (visibleClouds.length > 0) {
                const targetCloud = Phaser.Utils.Array.GetRandom(visibleClouds);
                
                // 闪电参数
                const x = targetCloud.x;
                const y = targetCloud.y;
                const scale = targetCloud.scale;

                // 闪电 y = 乌云 y + 偏移
                const lightningY = y + 20; // 适当重叠

                // 创建闪电 sprite
                const lightning = this.lightnings.create(x, lightningY, 'lightning');
                
                // 设置闪电的深度比乌云低，这样它看起来是从乌云"里面"或"后面"劈出来的
                lightning.setDepth(5);
                
                // 设置锚点为顶部中心
                lightning.setOrigin(0.5, 0);

                // 应用与乌云相同的大小
                lightning.setScale(scale);

                // 调整判定框大小
                // --- [COLLISION] --- 闪电碰撞框设置
                lightning.body.setSize(40, 40);
                lightning.body.setOffset(30, 140);
                
                lightning.play('lightning_strike');
                
                // 屏幕闪烁效果 (持续100ms，白色)
                this.cameras.main.flash(100, 255, 255, 255);

                // 增加闪电自身的闪烁效果 (Tween)
                this.tweens.add({
                    targets: lightning,
                    alpha: 0,
                    duration: 50,
                    yoyo: true,
                    repeat: 3,
                    onComplete: () => {
                        // 动画播放完或闪烁完后销毁
                    }
                });

                // 动画播放完销毁
                lightning.on('animationcomplete', () => {
                    lightning.destroy();
                });
            }
        },
        loop: true
    });

    // 触发无敌状态
    const triggerInvincible = (duration = 1000) => {
        player.isInvincible = true;
        console.log('进入无敌状态');

        // 闪烁效果 (白色)
        this.tweens.add({
            targets: player,
            alpha: 0.5, // 半透明
            duration: 100,
            yoyo: true,
            repeat: (duration / 200) - 1,
            onComplete: () => {
                player.isInvincible = false;
                player.alpha = 1;
                player.clearTint();
                console.log('无敌状态结束');
            }
        });
        
        // 如果想要白色填充闪烁，可以用 tintFill
        // 这里简单用 alpha 闪烁，或者我们可以交替 setTintFill
        let toggle = true;
        const blinkEvent = this.time.addEvent({
            delay: 20,
            repeat: (duration / 50) - 1,
            callback: () => {
                if (toggle) {
                    player.setTintFill(0xffffff);
                } else {
                    player.clearTint();
                }
                toggle = !toggle;
            }
        });
        
        // 确保结束后清除 tint
        this.time.delayedCall(duration, () => {
             player.clearTint();
             player.isInvincible = false;
        });
    };

    // 统一伤害处理函数
    const takeDamage = () => {
        if (this.currentHp <= 0) return; // 已经死了

        this.currentHp--;
        console.log(`收到伤害，剩余血量: ${this.currentHp}`);
        
        // 更新 UI (隐藏最后一个 icon)
        if (this.hpIcons && this.hpIcons.length > 0) {
             const icon = this.hpIcons[this.currentHp]; // 比如剩2血，隐藏 index=2 的那个(第3个)
             if (icon) icon.setVisible(false);
        }

        if (this.currentHp <= 0) {
            console.log('GAME OVER');
            // 显示 Game Over 文字
            this.add.text(400, 300, 'GAME OVER', { 
                fontSize: '64px', 
                fill: '#ff0000', 
                fontStyle: 'bold' 
            })
            .setOrigin(0.5)
            .setScrollFactor(0)
            .setDepth(10001);
            
            this.gameOver = true;
        }
    };

    // 闪电碰撞检测
    this.physics.add.overlap(player, this.lightnings, (player, lightning) => {
        // 如果已经受伤或处于无敌/眩晕状态/倒地状态，忽略
        // 增加调试模式无敌判断
        // 增加咖啡增强状态下的免疫判断
        if (player.isStunned || player.isDown || player.isInvincible || this.debugInvincible || this.isPoweredUp) return;

        // 如果正在攻击，强制中断攻击状态
        if (this.isAttacking) {
            this.isAttacking = false;
        }

        // 判定击中
        console.log('被闪电击中！进入眩晕状态');
        takeDamage(); // 扣血

        player.isStunned = true; // 标记为眩晕
        
        // 1. 震屏效果 (比撞车轻微一点，但频率高)
        this.cameras.main.shake(200, 0.02);

        // 2. 播放粒子特效
        if (this.sparkEmitter) {
            this.sparkEmitter.explode(30, player.x, player.y);
        }

        // 3. 颜色闪烁 (Tint)
        // 快速闪烁青色和红色
        this.tweens.addCounter({
            from: 0,
            to: 10,
            duration: 200, // 持续0.5秒
            onUpdate: (tween) => {
                const val = Math.floor(tween.getValue());
                if (val % 2 === 0) {
                    player.setTint(0x00ffff); // 青色
                } else {
                    player.setTint(0xff0000); // 红色
                }
            },
            onComplete: () => {
                player.clearTint();
            }
        });

        // 播放被击中动画 (触电)
        player.play('hit');
        
        // 停止移动 (虽然 update 里会锁住，这里也先停一下保险)
        player.setVelocity(0);

        // 监听动画完成事件 (仅一次)
        // 当 hit 动画播放完毕后，立即解除眩晕，并进入无敌
        player.once('animationcomplete', (animation) => {
            if (animation.key === 'hit') {
                if (this.currentHp > 0) {
                    // 如果还活着，恢复状态
                    player.isStunned = false;
                    console.log('眩晕结束，恢复移动');
                    triggerInvincible(1000); // 1秒无敌
                } else {
                    // 死了，倒地
                    player.isStunned = false; // 解除眩晕标记，以便 update 逻辑能处理（或者直接保持 isDown）
                    player.isDown = true;
                    player.play('down');
                    player.setTint(0x555555); // 变灰
                }
            }
        });
    });

    // --- 下雨特效 (多层视差更真实) ---
    // 1. 动态生成雨滴纹理 (更细腻，带倾斜)
    if (!this.textures.exists('rain_texture')) {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        // 画布尺寸 256x256
        graphics.lineStyle(2, 0xcccccc, 0.8); // 变细，透明度降低
        // 减少雨滴数量 (100 -> 50)
        for (let i = 0; i < 50; i++) {
            const x = Phaser.Math.Between(0, 256);
            const y = Phaser.Math.Between(0, 256);
            const len = Phaser.Math.Between(8, 20); // 长度稍微变短
            graphics.moveTo(x, y);
            graphics.lineTo(x - 2, y + len); // 稍微向左下倾斜，模拟风势
        }
        graphics.strokePath();
        graphics.generateTexture('rain_texture', 256, 256);
    }

    // 2. 创建多层雨幕 (视差滚动)
    this.rainLayers = [];
    
    // --- 电击特效粒子 ---
    // 生成电火花纹理
    if (!this.textures.exists('spark')) {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        graphics.fillStyle(0x00ffff, 1); // 青色
        graphics.fillRect(0, 0, 4, 4);
        graphics.generateTexture('spark', 4, 4);
    }

    // 创建粒子管理器
    this.sparkEmitter = this.add.particles(0, 0, 'spark', {
        speed: { min: 100, max: 300 },
        angle: { min: 0, max: 360 },
        scale: { start: 1, end: 0 },
        blendMode: 'ADD',
        lifespan: 300,
        gravityY: 200,
        emitting: false
    });
    this.sparkEmitter.setDepth(200); // 确保在角色上面

    // 远景雨 (小、慢、透明)
    const farRain = this.add.tileSprite(400, 300, 800, 600, 'rain_texture');
    farRain.setScrollFactor(0);
    farRain.setDepth(9990);
    farRain.setAlpha(0.2); // 降低透明度 0.4 -> 0.2
    farRain.setTileScale(0.5); 
    this.rainLayers.push({ sprite: farRain, speedY: 15, speedX: 1 });

    // 中景雨 (中等)
    const midRain = this.add.tileSprite(400, 300, 800, 600, 'rain_texture');
    midRain.setScrollFactor(0);
    midRain.setDepth(9995);
    midRain.setAlpha(0.4); // 降低透明度 0.7 -> 0.4
    midRain.setTileScale(0.8);
    this.rainLayers.push({ sprite: midRain, speedY: 25, speedX: 2 });

    // 近景雨 (大、快、清晰)
    const nearRain = this.add.tileSprite(400, 300, 800, 600, 'rain_texture');
    nearRain.setScrollFactor(0);
    nearRain.setDepth(9999);
    nearRain.setAlpha(0.6); // 降低透明度 1.0 -> 0.6
    nearRain.setTileScale(1.2); 
    this.rainLayers.push({ sprite: nearRain, speedY: 40, speedX: 3 });

    // --- 汽车逻辑 ---
    this.cars = this.physics.add.group();

    // 封装生成单辆汽车的函数
    const spawnCar = (x, y) => {
        const car = this.cars.create(x, y, 'car_anim');
        if (car) {
            car.play('car_run');
            car.setVelocityX(-400 - Phaser.Math.Between(0, 50)); // 速度差异减小，防止严重追尾
            car.setScale(1.5); 
            // --- [COLLISION] --- 汽车碰撞框设置
            car.body.setSize(110, 40);
            car.body.setOffset(60, 65);
        }
        return car;
    };

    // --- 车道管理与防重叠逻辑 ---
    // 定义4条固定车道 (Y轴坐标)，覆盖 220-500 区域
    const LANES = [240, 320, 400, 480]; 

    // 检查某个位置是否安全 (没有车重叠)
    const isPositionSafe = (x, y) => {
        const safeDistanceX = 350; // X轴最小安全距离 (车宽约220，留足空隙)
        const safeDistanceY = 40;  // Y轴最小判断距离 (同车道)
        
        const cars = this.cars.getChildren();
        for (let car of cars) {
            if (!car.active) continue;
            
            // 如果在同一车道 (Y轴接近)
            if (Math.abs(car.y - y) < safeDistanceY) {
                // 且X轴距离太近
                if (Math.abs(car.x - x) < safeDistanceX) {
                    return false;
                }
            }
        }
        return true;
    };

    // 获取一个随机的安全车道
    const getSafeLane = (spawnX) => {
        // 随机打乱车道顺序尝试
        const shuffledLanes = Phaser.Utils.Array.Shuffle([...LANES]);
        
        for (let laneY of shuffledLanes) {
            if (isPositionSafe(spawnX, laneY)) {
                return laneY;
            }
        }
        return null; // 没有可用车道
    };

    // 1. 普通定时生成 (保持每3秒一辆)
    this.time.addEvent({
        delay: 3000, 
        callback: () => {
            const cam = this.cameras.main;
            const spawnX = cam.scrollX + cam.width + 100;
            
            // 尝试获取安全车道
            const laneY = getSafeLane(spawnX);
            if (laneY !== null) {
                spawnCar(spawnX, laneY);
            } else {
                // 如果当前没位置，推迟一点点再试 (例如往右挪100像素)
                // 或者直接跳过这一辆，避免堆积
                console.log('车道拥堵，跳过生成');
            }
        },
        loop: true
    });

    // 2. 车流潮汐逻辑 (随机触发一波车流)
    const triggerCarWave = () => {
        console.log("⚠️ 注意！车流来袭！");
        const cam = this.cameras.main;
        const startX = cam.scrollX + cam.width + 200; // 稍微远一点

        // 随机生成 3 到 5 辆车
        const count = Phaser.Math.Between(3, 5);
        
        for (let i = 0; i < count; i++) {
            // 基础位置：每一辆车在X轴上拉开距离
            let spawnX = startX + i * Phaser.Math.Between(200, 300);
            
            // 尝试找到一个安全车道
            let laneY = getSafeLane(spawnX);
            
            // 如果第一次尝试失败（可能刚好和普通生成的车冲突），尝试往后挪
            if (laneY === null) {
                spawnX += 200;
                laneY = getSafeLane(spawnX);
            }

            if (laneY !== null) {
                spawnCar(spawnX, laneY);
            }
        }

        // 稍微震动提示
        this.cameras.main.shake(500, 0.005);

        // 安排下一波车流 (10秒到20秒之间)
        this.time.delayedCall(Phaser.Math.Between(10000, 20000), triggerCarWave);
    };

    // 启动第一波车流倒计时
    this.time.delayedCall(Phaser.Math.Between(10000, 20000), triggerCarWave);

    // 汽车碰撞检测
    this.physics.add.overlap(player, this.cars, (player, car) => {
        // 如果已经倒地或无敌，就不重复触发
        // 增加调试模式无敌判断
        if (player.isDown || player.isInvincible || this.debugInvincible) return;

        // 攻击状态 或 增强状态 下击飞汽车
        if (this.isAttacking || this.isPoweredUp) {
            console.log('攻击/增强撞飞汽车！');
            // 播放撞击特效
            const boomSprite = this.add.sprite(car.x, car.y, 'boom');
            boomSprite.setDepth(20);
            boomSprite.play('boom_anim');
            boomSprite.once('animationcomplete', () => boomSprite.destroy());
            
            // 稍微震屏
            this.cameras.main.shake(100, 0.01);
            
            // 击飞效果：向后飞出并旋转
            car.body.enable = false; // 禁用物理碰撞，防止再次触发
            
            this.tweens.add({
                targets: car,
                x: car.x + 3000, // 再次加大距离，配合更长的持续时间，防止被追上
                y: car.y - 1000, // 飞得更高
                angle: 1080,     // 旋转3圈
                alpha: 0,        // 慢慢消失
                duration: 6000,  // 动作变慢（时间加倍）
                ease: 'Cubic.easeOut',
                onComplete: () => {
                    car.destroy();
                }
            });
            return;
        }

        // 游戏失败逻辑
        console.log('被汽车撞到了！');
        
        takeDamage(); // 扣血

        // 震屏
        this.cameras.main.shake(100, 0.01);

        // 播放撞击特效
        // 计算中间位置
        const midX = (player.x + car.x) / 2;
        const midY = (player.y + car.y) / 2;
        
        const boomSprite = this.add.sprite(midX, midY, 'boom');
        boomSprite.setDepth(20); // 确保在最上层
        boomSprite.play('boom_anim');
        
        // 初始大小为 0.5
        boomSprite.setScale(0.1);
        
        // 随机初始角度
        boomSprite.setAngle(Phaser.Math.Between(0, 360));

        // 动画过程中变大，并且旋转
        this.tweens.add({
            targets: boomSprite,
            scale: 1, // 变大到 2 倍
            angle: boomSprite.angle + Phaser.Math.Between(-45, 45), // 稍微转动一下
            duration: 100, // 持续 500ms
            ease: 'Power1'
        });
        
        // 动画播放完后销毁
        boomSprite.once('animationcomplete', () => {
            boomSprite.destroy();
        });
        // 清除眩晕状态 (防止被闪电击中后立即被撞导致状态卡死)
        player.isStunned = false;

        player.isDown = true; // 标记为倒地状态
        // 播放倒地动画
        player.play('down');
        // 调整倒地动画的大小 (如果需要比平时大或小)
        player.setScale(1.5); 
        // 关键点：setScale 会同时放大 body。我们需要手动把 body 的尺寸缩回去，保持原判定框大小。
        // 原判定框大小是 80x150 (见 create 函数 line 203)
        // 放大 1.5 倍后，body 也会变成 120x225
        // 所以我们需要重新 setSize 为 80/1.5 和 150/1.5 吗？
        // 不，body.setSize 是设置绝对像素值。如果 scale 变了，body 也会跟着 scale 变。
        // Phaser Arcade Physics 中，body.width/height 是实际碰撞区域。
        // 当 sprite.scale 改变时，body 默认会重新计算。
        // 如果我们想保持判定框视觉大小不变，需要反向调整 setSize。
        // 比如原本 80x150。现在 scale 1.5。
        // 想要判定框依然是 80x150 那么大（相对于世界坐标）。
        // 实际上只要在 setScale 后重新调用 setSize(80, 150) 并不会生效，因为 scale 仍然作用于 body。
        // 正确做法：body.setSize(originalWidth / scaleX, originalHeight / scaleY)
        // 80 / 1.5 = 53.33, 150 / 1.5 = 100
        player.body.setSize(80, 100);
        // 偏移量也需要调整，原本是 (0, 0) 或者居中
        // 重新计算 offset 保证居中
        // player.body.setOffset(...) 
        
        // 击飞效果：水平向后滑行一段距离 (无重力)
        // 记录起始位置，用于同步背景滚动
        const startX = player.x;
        const targetX = player.x - 300;
        let lastPlayerX = startX;

        this.tweens.add({
            targets: player,
            x: targetX, // 向后移动一段距离
            duration: 1000,
            ease: 'Power2',
            onUpdate: (tween, target) => {
                // 背景跟随倒退
                // 计算这一帧人物倒退了多少
                const delta = player.x - lastPlayerX;
                lastPlayerX = player.x;

                // 如果人物 x 减小 (delta < 0)，背景 tilePositionX 应该减小还是增加？
                // 正常跑动时：
                // 右跑 (x增加) -> 背景向左滚 -> tilePositionX 增加 (speed * 0.02)
                // 左跑 (x减小) -> 背景向右滚 -> tilePositionX 减小
                
                // 这里人物 x 减小，所以背景也应该向右滚 (tilePositionX 减小)
                // 保持 1:1 或一定比例的视差
                // 这里我们使用和 update 中相似的比例，或者直接跟随 delta
                // 如果是 1:1 同步，应该是 += delta * (scale)
                // update 中 speed 300 -> tilePositionX += 6 (300*0.02)
                // 实际上 speed 是 px/s。 update 是每帧。
                // 300px/s 对应 每帧 5px (60fps). 
                // update里加的是 6. 所以大概是 1.2 倍?
                
                // 这里我们直接用 delta，看看效果。如果觉得不够快，可以乘系数
                // 修正：除以 tileScaleX 以保证 1:1 的视觉移动距离 (解决云朵/背景偏移问题)
                if (this.bg.tileScaleX) {
                    this.bg.tilePositionX += delta / this.bg.tileScaleX;
                } else {
                    this.bg.tilePositionX += delta;
                }
            }
        });
        // 确保没有残留速度
        player.setVelocity(0, 0);

        // 物理系统不完全暂停，让动画播完？或者只暂停汽车
        // this.physics.pause(); // 全局暂停会导致动画也可能停住（取决于 update）
        
        
        // 3秒后恢复 (仅当还有血时)
        this.time.delayedCall(3000, () => {
             // 如果对象已经被销毁，或者已经 Game Over，则不执行恢复
             if (!player.active || this.currentHp <= 0) return;
             
             player.isDown = false;
             player.clearTint();
             player.play('idle');
             player.setScale(1);
             // 恢复原来的判定框大小
             player.body.setSize(80, 100);
             
             triggerInvincible(2000); // 复活后给更长的无敌时间 (2秒)
        });
    });

    // --- 全局滤镜 (统一画面色调) ---
    // 添加深蓝色遮罩，营造暴风雨的阴郁氛围，并统一素材色调
    const colorOverlay = this.add.rectangle(400, 300, 800, 600, 0x051030); // 深蓝黑色
    colorOverlay.setScrollFactor(0);
    colorOverlay.setDepth(30000); // 确保在最顶层 (比雨水更高)
    colorOverlay.setAlpha(0.15);   // 不透明度
    colorOverlay.setBlendMode(Phaser.BlendModes.MULTIPLY); // 正片叠底效果

    // --- UI 进度条 ---
    // 定义终点距离 (例如 20000 像素)
    this.finishDistance = 20000;
    
    // 创建进度条背景
    this.progressBar = this.add.image(400, 530, 'progress_bar'); //530
    this.progressBar.setScrollFactor(0);
    this.progressBar.setDepth(30001); // 确保在滤镜之上
    // 假设原图较大，适当缩放
    // 根据图片实际情况调整，这里先假设缩放到宽度 600
    // this.progressBar.displayWidth = 600; 
    // this.progressBar.scaleY = this.progressBar.scaleX;
    
    // 如果图片太大，可能需要缩放。这里先按 0.6 缩放
    this.progressBar.setScale(0.6);

    // 创建玩家头像
    this.head = this.add.image(0, 0, 'head');
    this.head.setScrollFactor(0);
    this.head.setDepth(30002); // 在进度条之上
    this.head.setScale(0.5); // 头像也缩放一下
    
    // --- 定义进度条的曲线路径 ---
    // 根据进度条图片的位置和大致形状定义关键点
    // 进度条中心在 (400, 50)，缩放 0.6
    const barWidth = this.progressBar.width * this.progressBar.scaleX;
    const startX = this.progressBar.x - barWidth / 2 + 120; // 起点 X
    const endX = this.progressBar.x + barWidth / 2 - 80;   // 终点 X
    const BaseY = this.progressBar.y;

    // 这里定义一个波浪形的路径点 (Spline)
    // 用户需求：起点 -> 上 -> 下 -> 上 -> 下 -> 终点
    const curvePoints = [
        startX, BaseY + 10,           // 起点
        startX + (endX - startX) * 0.2, BaseY - 5,  // 上
        startX + (endX - startX) * 0.4, BaseY + 35,  // 下
        startX + (endX - startX) * 0.7, BaseY - 0,  // 上
        startX + (endX - startX) * 0.9, BaseY + 35,  // 下
        endX, BaseY + 10              // 终点
    ];

    this.progressPath = new Phaser.Curves.Spline(curvePoints);
    
    // 用于存储计算出的头像位置
    this.headPosition = new Phaser.Math.Vector2();

    // 在开发模式下可以绘制路径看看 (发布时注释掉)
    // const graphics = this.add.graphics();
    // graphics.lineStyle(2, 0x00ff00, 1);
    // this.progressPath.draw(graphics, 64);
    // graphics.setScrollFactor(0);
    // graphics.setDepth(30003);

}

function update() {
    if (!this.player || !this.cursors) return;

    // 雨滴下落效果 (多层更新) - 移到最前，确保无论什么状态雨都在下
    if (this.rainLayers) {
        this.rainLayers.forEach(layer => {
            layer.sprite.tilePositionY -= layer.speedY; 
            layer.sprite.tilePositionX += layer.speedX; 
        });
    }

    // 清理跑出屏幕左侧的汽车
    if (this.cars) {
        const cam = this.cameras.main;
        this.cars.children.each(car => {
            if (car.active && car.x < cam.scrollX - 300) {
                car.destroy();
            }
        });
    }

    // 如果游戏结束（被车撞倒），停止一切输入响应
    if (this.gameOver || this.player.isDown) {
        return; 
    }

    // 如果处于眩晕状态，无法移动
    if (this.player.isStunned) {
        this.player.setVelocity(0);
        // 确保播放 hit 动画 (防止被 update 里的逻辑覆盖)
        if (this.player.anims.currentAnim && this.player.anims.currentAnim.key !== 'hit') {
            this.player.play('hit');
        }
        return;
    }

    // --- 攻击逻辑 ---
    // 只有在增强状态下，且没有正在攻击时，按下Z键触发
    if (this.isPoweredUp && Phaser.Input.Keyboard.JustDown(this.keyZ) && !this.isAttacking) {
        this.isAttacking = true;
        this.player.play('attack');
        this.player.setVelocity(0); // 立即停止移动
        
        // 监听动画完成
        this.player.once('animationcomplete', (anim) => {
            if (anim.key === 'attack') {
                this.isAttacking = false;
            }
        });
    }

    // 如果正在攻击，禁止移动
    if (this.isAttacking) {
        this.player.setVelocity(0);
        return; 
    }

    // 普通速度 300，增强速度 500，调试无敌模式 800
    const speed = this.debugInvincible ? 800 : (this.isPoweredUp ? 500 : 300);
    
    // 确保非倒地状态下缩放为 1 (重置可能的状态残留)
    if (this.player.scaleX !== 1 || this.player.scaleY !== 1) {
        this.player.setScale(1);
    }

    // 重置速度
    this.player.setVelocity(0);
    let isMoving = false;

    // 水平移动
    if (this.cursors.left.isDown) {
        this.player.setVelocityX(-speed);
        this.player.setFlipX(true); // 向左翻转
        isMoving = true;
    } else if (this.cursors.right.isDown) {
        this.player.setVelocityX(speed);
        this.player.setFlipX(false); // 向右（默认）
        isMoving = true;
    }

    // 垂直移动 (限制在道路区域 380 - 580)
    if (this.cursors.up.isDown && this.player.y > 180) {
        this.player.setVelocityY(-speed);
        isMoving = true;
    } else if (this.cursors.down.isDown && this.player.y < 480) {
        this.player.setVelocityY(speed);
        isMoving = true;
    }

    // 强制修正位置，防止因速度过快冲出边界
    if (this.player.y < 180) this.player.y = 180;
    if (this.player.y > 480) this.player.y = 480;

    // --- 更新进度条 ---
    if (this.progressBar && this.head && this.progressPath) {
        // 计算进度 (0 到 1)
        // 假设起点是 400 (初始生成位置)
        let progress = (this.player.x - 400) / this.finishDistance;
        
        // 限制范围
        if (progress < 0) progress = 0;
        if (progress > 1) progress = 1;

        // 使用 Spline 路径获取头像位置
        this.progressPath.getPoint(progress, this.headPosition);
        
        this.head.x = this.headPosition.x;
        // 在路径的基础上，稍微加一点点上下的浮动动画，增加趣味性
        // 这里的 -10 是基础偏移，让头像位于线条上方
        // Math.sin(this.time.now / 200) * 3 是动态浮动，幅度 +/- 3 像素
        this.head.y = this.headPosition.y - 10 + Math.sin(this.time.now / 200) * 3;
    }

    // 动画状态管理
    if (this.isAttacking) {
        // 如果正在攻击，不切换动画，但保留背景滚动
        if (isMoving && this.bg && this.bg.tileScaleX) {
             this.bg.tilePositionX = (this.player.x - 400) / this.bg.tileScaleX;
        }
    } else if (isMoving) {
        if (this.isPoweredUp) {
            this.player.anims.play('powerup_run', true);
        } else {
            this.player.anims.play('run', true);
        }
        
        // 背景滚动逻辑 (修正：直接跟随玩家位置，消除偏移)
        // 之前使用 speed * 0.02 会导致背景滚动速度与玩家实际位移不匹配，产生滑步/云朵偏移
        // 现在直接根据 player.x 计算 tilePositionX
        if (this.bg && this.bg.tileScaleX) {
             // 假设初始位置 400 对应 tilePositionX 0
             this.bg.tilePositionX = (this.player.x - 400) / this.bg.tileScaleX;
        }

    } else {
        // 无论是否增强，静止都使用普通待机动画
        // 如果是增强状态，用增强待机
        if (this.isPoweredUp) {
             this.player.anims.play('powerup_idle', true);
        } else {
             this.player.anims.play('idle', true);
        }
        
        // 静止时背景也停止滚动，或者慢速滚动？
        // 既然是"无缝衔接"，通常指背景一直在动
        // 暂时设定静止时不动
    }
}