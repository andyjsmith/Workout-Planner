/* Equipment, exercises (each with its picture) and the evidence the planner leans on. */
(function (root) {
  /* ---------- equipment ----------
   * w: where it can be picked (g gym, h home). art: picture in img/iso. caps: what it lets you do. */
  const E = [];
  const eq = (id, name, hint, w, group, art, caps) => E.push({ id, name, hint, w, group, art, caps: caps || [id] });
  const GROUPS = [
    ['legs', 'Leg machines'], ['push', 'Pushing machines'], ['pull', 'Pulling machines'], ['cable', 'Cables and core'],
    ['free', 'Free weights and racks'], ['body', 'Bodyweight stations'], ['cardio', 'Cardio machines'], ['small', 'Small stuff'],
  ];
  eq('legpress', 'Leg press', 'Lie back, push a big plate away with your feet', 'g', 'legs', 'leg_press');
  eq('hack', 'Hack squat', 'Squat on a slanted sled, shoulders under pads', 'g', 'legs', 'hack_squat');
  eq('legext', 'Leg extension', 'Sit and kick your shins up', 'g', 'legs', 'leg_ext');
  eq('seatcurl', 'Seated leg curl', 'Sit and pull your heels under you', 'g', 'legs', 'seated_curl');
  eq('lyingcurl', 'Lying leg curl', 'Lie face down, curl heels to your bum', 'g', 'legs', 'lying_curl');
  eq('thrustm', 'Hip thrust machine', 'Drive a padded bar up with your hips', 'g', 'legs', 'thrust_machine');
  eq('kickm', 'Glute kickback machine', 'Push one foot back and up', 'g', 'legs', 'kick_machine');
  eq('abductor', 'Hip abductor', 'Push your knees apart', 'g', 'legs', 'abductor_m');
  eq('adductor', 'Hip adductor', 'Squeeze your knees together', 'g', 'legs', 'adductor_m');
  eq('calfstand', 'Standing calf raise', 'Shoulders under pads, rise onto your toes', 'g', 'legs', 'calf_stand');
  eq('calfseat', 'Seated calf raise', 'Pad on your knees, lift your heels', 'g', 'legs', 'calf_seat');

  eq('chestpress', 'Chest press', 'Sit and push handles straight ahead', 'g', 'push', 'chest_press');
  eq('incpress', 'Incline chest press', 'Lean back, push handles up and forward', 'g', 'push', 'inc_press_m');
  eq('shoulderpress', 'Shoulder press', 'Sit and push handles overhead', 'g', 'push', 'shoulder_press');
  eq('pecdeck', 'Pec deck / fly', 'Sit and hug the arms together', 'g', 'push', 'pec_deck');
  eq('latraise', 'Lateral raise machine', 'Lift your elbows out to the sides', 'g', 'push', 'lat_raise_m');
  eq('tricepm', 'Triceps press machine', 'Sit and push handles down by your sides', 'g', 'push', 'tricep_m');

  eq('pulldown', 'Lat pulldown', 'Pull a wide bar down to your chest', 'g', 'pull', 'pulldown');
  eq('lowrow', 'Seated cable row', 'Feet braced, pull a handle to your stomach', 'g', 'pull', 'low_row');
  eq('rowm', 'Chest-supported row', 'Chest on a pad, pull handles back', 'g', 'pull', 'row_machine');
  eq('tbar', 'T-bar row', 'Stand over a bar fixed at one end and row it', 'g', 'pull', 'tbar_row');
  eq('assist', 'Assisted pull-up / dip', 'Kneel on a pad that helps lift you', 'g', 'pull', 'assist_pullup');
  eq('curlm', 'Biceps curl machine', 'Arms on a slanted pad, curl handles up', 'g', 'pull', 'curl_machine');

  eq('cable', 'Cable station', 'Pulleys you can slide up and down', 'g', 'cable', 'cable_fly');
  eq('abm', 'Ab crunch machine', 'Sit and curl your chest down', 'g', 'cable', 'ab_machine');
  eq('twistm', 'Torso rotation', 'Sit and twist from side to side', 'g', 'cable', 'twist_machine');
  eq('backext', 'Back extension bench', 'Hang over a pad and raise your body', 'g', 'cable', 'back_ext');

  eq('rack', 'Squat rack + barbell', 'Tall frame that holds a loaded bar', 'gh', 'free', 'rack', ['rack', 'bar']);
  eq('benchrack', 'Bench press station', 'Flat bench with a bar held above it', 'g', 'free', 'benchrack', ['benchpress', 'bench', 'bar']);
  eq('smith', 'Smith machine', 'A bar that slides on fixed rails', 'g', 'free', 'smith_squat');
  eq('dbs', 'Dumbbells', 'A rack or a few fixed pairs', 'gh', 'free', 'dumbbells', ['db']);
  eq('adjdb', 'Adjustable dumbbells', 'One pair, change the weight', 'h', 'free', 'dbsingle', ['db']);
  eq('dbjoin', 'Dumbbells that join into a bar', 'Adjustable pair plus a connector', 'h', 'free', 'dbjoin', ['db', 'bar']);
  eq('barbell', 'Barbell + plates', 'No rack, lifts start from the floor', 'gh', 'free', 'barbell', ['bar']);
  eq('incbench', 'Adjustable bench', 'The back tilts up', 'gh', 'free', 'incline', ['bench', 'incb']);
  eq('flatbench', 'Flat bench', 'Does not tilt', 'gh', 'free', 'flat', ['bench']);
  eq('ez', 'EZ curl bar', 'Short bar with a zigzag grip', 'gh', 'free', 'ezbar', ['ez']);
  eq('trap', 'Trap bar', 'Hexagon you stand inside', 'g', 'free', 'trapbar', ['trap']);
  eq('kettle', 'Kettlebells', 'Cannonball with a handle', 'gh', 'free', 'kettlebells', ['kb']);

  eq('pullbar', 'Pull-up bar', 'Doorway, wall or rig', 'gh', 'body', 'pullup');
  eq('dips', 'Dip bars', 'Two parallel bars to hold yourself up on', 'gh', 'body', 'dipbars', ['dipbars']);
  eq('captain', 'Captain’s chair', 'Forearms on pads, legs hanging', 'g', 'body', 'captain_raise');
  eq('trx', 'Suspension straps', 'TRX or gym rings', 'gh', 'body', 'trx');

  eq('treadmill', 'Treadmill', 'Walk or run', 'gh', 'cardio', 'treadmill_c');
  eq('elliptical', 'Elliptical', 'Gliding pedals and moving handles', 'gh', 'cardio', 'elliptical_c');
  eq('bike', 'Exercise bike', 'Upright, recumbent or fan bike', 'gh', 'cardio', 'bike_c');
  eq('rower', 'Rowing machine', 'Sliding seat and a pull handle', 'gh', 'cardio', 'rower_c');
  eq('stairs', 'Stair climber', 'Endless moving steps', 'g', 'cardio', 'stairs_c');

  eq('band', 'Resistance bands', 'Loops or tubes', 'gh', 'small', 'bands');
  eq('chair', 'Sturdy chair or step', 'Holds your weight without sliding', 'h', 'small', 'chair');
  eq('wheel', 'Ab wheel', 'Small wheel with two handles', 'gh', 'small', 'abwheel');
  eq('ball', 'Stability ball', 'Big inflatable ball', 'gh', 'small', 'ball');
  eq('rope', 'Jump rope', '', 'gh', 'small', 'rope');

  /* ---------- exercises ----------
   * need: alternatives separated by |, combined with +. q: how good a default it is (1-5).
   * d: skill 1-3. kind: load (default), bw, time, cardio. uni: one side at a time. av: joints it asks a lot of. */
  const X = [];
  const ex = (id, name, need, slot, prim, sec, o, cue) =>
    X.push({ id, name, need, slot, prim: prim.split(' '), sec: sec ? sec.split(' ') : [], q: 3, d: 1, kind: 'load', av: [], ...o, cue });

  // --- squat pattern
  ex('leg_press', 'Leg press', 'legpress', 'squat', 'quads glutes', 'adductors', { q: 4.6 },
    'Feet shoulder width. Lower until your knees are well bent and your lower back stays on the pad, then push.');
  ex('back_squat', 'Barbell back squat', 'rack', 'squat', 'quads glutes', 'adductors lowback', { q: 5, d: 2, av: ['knees', 'back'] },
    'Bar on your upper back. Sit down between your heels as deep as you can control, then stand. Set the safety bars.');
  ex('hack_squat', 'Hack squat', 'hack', 'squat', 'quads glutes', 'adductors', { q: 4.7, av: ['knees'] },
    'Back flat on the pad, feet mid platform. Lower slowly until your thighs pass parallel, then push.');
  ex('front_squat', 'Front squat', 'bar', 'squat', 'quads glutes', 'upperback abs', { q: 3.6, d: 3, av: ['knees', 'wrists'] },
    'Bar rests on the front of your shoulders, elbows high. Stay upright as you squat. Clean the bar up or take it from a rack.');
  ex('smith_squat', 'Smith machine squat', 'smith', 'squat', 'quads glutes', 'adductors', { q: 4, av: ['knees'] },
    'Feet slightly in front of the bar. Twist the bar to unlock it, lower under control, then push up.');
  ex('goblet', 'Goblet squat', 'db|kb', 'squat', 'quads glutes', 'abs adductors', { q: 3.9, av: ['knees'] },
    'Hold one weight against your chest. Sit deep between your knees, chest up, then stand.');
  ex('band_squat', 'Banded squat', 'band', 'squat', 'quads glutes', 'adductors', { q: 2.4, av: ['knees'] },
    'Stand on the band and hold it at your shoulders. Squat, then drive up against the stretch.');
  ex('air_squat', 'Slow bodyweight squat', '', 'squat', 'quads glutes', 'adductors', { q: 1.6, kind: 'bw', av: ['knees'] },
    'Three seconds down, one second pause at the bottom, then stand. Slowness makes it hard enough to count.');

  // --- single leg
  ex('bulgarian', 'Bulgarian split squat', 'db+bench|db+chair', 'lunge', 'quads glutes', 'adductors hams', { q: 4.2, d: 2, uni: 1, av: ['knees'] },
    'Back foot up on the bench, weights by your sides. Drop straight down, push through the front heel.');
  ex('reverse_lunge', 'Reverse lunge', 'db|kb', 'lunge', 'quads glutes', 'hams adductors', { q: 3.7, uni: 1, av: ['knees'] },
    'Step back, lower the back knee towards the floor, push through the front foot to return.');
  ex('step_up', 'Step-up', 'db+bench|db+chair|chair|bench', 'lunge', 'quads glutes', 'hams', { q: 2.9, uni: 1, av: ['knees'] },
    'Whole foot on the step. Stand up using only the top leg, then lower slowly. Hold weights if you have them.');
  ex('bw_lunge', 'Bodyweight split squat', '', 'lunge', 'quads glutes', 'hams adductors', { q: 2, kind: 'bw', uni: 1, av: ['knees'] },
    'Feet stay planted, one ahead of the other. Lower for three seconds, push up through the front heel.');

  // --- hip hinge
  ex('rdl', 'Romanian deadlift', 'bar', 'hinge', 'hams glutes', 'lowback forearms', { q: 5, d: 2, av: ['back'] },
    'Slight knee bend. Push your hips back with the bar close to your legs until your hamstrings stretch, then stand tall.');
  ex('deadlift', 'Deadlift', 'bar', 'hinge', 'glutes hams', 'lowback upperback quads forearms', { q: 4.1, d: 3, av: ['back'] },
    'Bar over mid foot, back flat. Push the floor away and stand up with the bar against your legs.');
  ex('trap_dl', 'Trap bar deadlift', 'trap', 'hinge', 'glutes quads hams', 'lowback upperback forearms', { q: 4.6, d: 2, av: ['back'] },
    'Stand inside the bar, chest up. Push the floor away until you are standing straight.');
  ex('db_rdl', 'Dumbbell Romanian deadlift', 'db|kb', 'hinge', 'hams glutes', 'lowback forearms', { q: 4.3, av: ['back'] },
    'Weights slide down your thighs as your hips go back. Stop when you feel the stretch, then stand tall.');
  ex('back_ext', 'Back extension', 'backext', 'hinge', 'hams glutes lowback', '', { q: 3.4, kind: 'bw' },
    'Pad just below your hip bones. Bend at the hips, then squeeze your glutes to come up straight. Hug a plate to progress.');
  ex('pull_through', 'Cable pull-through', 'cable', 'hinge', 'glutes hams', '', { q: 3 },
    'Face away from a low pulley, rope between your legs. Hips back, then snap them forward.');
  ex('kb_swing', 'Kettlebell swing', 'kb', 'hinge', 'glutes hams', 'lowback delts', { q: 3.1, d: 2, av: ['back'] },
    'Hike the bell back between your legs, then snap your hips so it floats to chest height. Arms stay loose.');
  ex('band_gm', 'Banded good morning', 'band', 'hinge', 'hams glutes', 'lowback', { q: 2.6, av: ['back'] },
    'Band under your feet and over your shoulders. Push your hips back, then stand tall.');
  ex('sl_rdl', 'Single-leg hip hinge', '', 'hinge', 'hams glutes', 'lowback', { q: 1.8, d: 2, kind: 'bw', uni: 1 },
    'Balance on one leg and tip forward as the other leg swings back. Keep your hips level.');

  // --- glutes
  ex('hip_thrust', 'Barbell hip thrust', 'bar+bench', 'glute', 'glutes', 'hams quads', { q: 4.6, d: 2 },
    'Upper back on the bench, padded bar over your hips. Drive up until your body is flat, squeeze, lower.');
  ex('thrust_machine', 'Machine hip thrust', 'thrustm', 'glute', 'glutes', 'hams quads', { q: 4.8 },
    'Back on the pad, belt or pad across your hips. Drive up until your body is flat, pause, lower.');
  ex('db_thrust', 'Dumbbell hip thrust', 'db+bench|db+chair', 'glute', 'glutes', 'hams quads', { q: 3.7 },
    'Upper back on the bench, dumbbell on your hips. Drive up until flat, squeeze, lower.');
  ex('kick_machine', 'Glute kickback machine', 'kickm', 'glute', 'glutes', 'hams', { q: 3.6, uni: 1 },
    'Lean on the pad and push the plate back and up with one heel. Do not arch your back.');
  ex('cable_kick', 'Cable kickback', 'cable', 'glute', 'glutes', 'hams', { q: 3, uni: 1 },
    'Ankle strap on a low pulley. Hold the frame and sweep your leg back without arching.');
  ex('sl_bridge', 'Single-leg glute bridge', '', 'glute', 'glutes', 'hams', { q: 2.2, kind: 'bw', uni: 1 },
    'Lie on your back, one foot down, other leg in the air. Drive your hips up and pause for two seconds.');

  // --- quads, hamstrings, calves, hips
  ex('leg_ext', 'Leg extension', 'legext', 'quad_iso', 'quads', '', { q: 4.4, av: ['knees'] },
    'Lean back a little, hold the seat. Straighten your knees, pause, lower for two to three seconds.');
  ex('wall_sit', 'Wall sit', '', 'quad_iso', 'quads', 'glutes', { q: 1.8, kind: 'time', av: ['knees'] },
    'Back flat on a wall, thighs level with the floor. Hold and keep breathing.');
  ex('heel_squat', 'Heels-raised goblet squat', 'db|kb', 'quad_iso', 'quads', 'glutes', { q: 2.9, av: ['knees'] },
    'Heels on a plate or book, weight at your chest. Let your knees travel forward and stay upright.');
  ex('seated_curl', 'Seated leg curl', 'seatcurl', 'ham_iso', 'hams', 'calves', { q: 4.8 },
    'Thigh pad snug. Pull your heels down and under the seat, then return slowly.');
  ex('lying_curl', 'Lying leg curl', 'lyingcurl', 'ham_iso', 'hams', 'calves', { q: 4.1 },
    'Hips pressed into the pad. Curl your heels towards your bum, lower for three seconds.');
  ex('ball_curl', 'Stability ball leg curl', 'ball', 'ham_iso', 'hams glutes', 'calves', { q: 3, d: 2, kind: 'bw' },
    'On your back, heels on the ball, hips up. Roll the ball in towards you, then out again without dropping your hips.');
  ex('band_curl_leg', 'Banded leg curl', 'band', 'ham_iso', 'hams', 'calves', { q: 2.5, uni: 1 },
    'Lie face down with the band around your ankle and anchored low behind you. Curl your heel in.');
  ex('slide_curl', 'Sliding leg curl', '', 'ham_iso', 'hams glutes', '', { q: 2.4, d: 2, kind: 'bw' },
    'On your back, heels on a towel on a smooth floor. Hips up, slide your heels out slowly and pull them back.');
  ex('calf_stand', 'Standing calf raise', 'calfstand', 'calf', 'calves', '', { q: 4.6 },
    'Balls of your feet on the edge. Sink your heels for a deep stretch, rise as high as you can.');
  ex('calf_seat', 'Seated calf raise', 'calfseat', 'calf', 'calves', '', { q: 3.7 },
    'Pad just above your knees. Drop your heels low, then lift them high.');
  ex('press_calf', 'Calf raise on the leg press', 'legpress', 'calf', 'calves', '', { q: 3.9 },
    'Only the balls of your feet on the plate, knees nearly straight. Push with your toes.');
  ex('db_calf', 'Dumbbell calf raise', 'db|kb', 'calf', 'calves', '', { q: 3.2, uni: 1 },
    'Stand on the edge of a step on one foot, weight in one hand. Full stretch at the bottom, pause at the top.');
  ex('bw_calf', 'Single-leg calf raise', '', 'calf', 'calves', '', { q: 2.5, kind: 'bw', uni: 1 },
    'One foot on a stair edge, hand on a wall. Sink low, rise high, no bouncing.');
  ex('abductor_m', 'Hip abductor machine', 'abductor', 'hip', 'abductors glutes', '', { q: 3.5 },
    'Pads outside your knees. Push out, pause, return slowly.');
  ex('adductor_m', 'Hip adductor machine', 'adductor', 'hip', 'adductors', '', { q: 3.5 },
    'Pads inside your knees. Squeeze together, pause, open slowly into a stretch.');
  ex('band_walk', 'Banded side steps', 'band', 'hip', 'abductors glutes', '', { q: 2.6, kind: 'bw' },
    'Band around your knees or ankles. Stay low and step sideways, keeping tension.');
  ex('side_leg', 'Side-lying leg raise', '', 'hip', 'abductors', 'glutes', { q: 1.8, kind: 'bw', uni: 1 },
    'Lie on your side, legs straight. Lift the top leg with toes pointing forward, lower slowly.');

  // --- horizontal push
  ex('bench', 'Barbell bench press', 'benchpress|rack+bench', 'hpush', 'chest', 'triceps delts', { q: 5, d: 2, av: ['shoulders'] },
    'Shoulder blades pinched, feet planted. Lower the bar to mid chest, press up. Use safeties or a spotter.');
  ex('chest_press', 'Machine chest press', 'chestpress', 'hpush', 'chest', 'triceps delts', { q: 4.6 },
    'Handles level with mid chest. Push until your arms are nearly straight, return until you feel a stretch.');
  ex('db_bench', 'Dumbbell bench press', 'db+bench', 'hpush', 'chest', 'triceps delts', { q: 4.6 },
    'Lower the weights beside your chest until you feel a stretch, then press up and slightly in.');
  ex('smith_bench', 'Smith machine bench press', 'smith+bench', 'hpush', 'chest', 'triceps delts', { q: 3.9 },
    'Line the bar up with mid chest. Unhook, lower with control, press.');
  ex('bar_floor', 'Barbell floor press', 'bar', 'hpush', 'chest triceps', 'delts', { q: 3.4 },
    'Lie on the floor with the bar over your chest. Lower until your upper arms touch down, pause, press.');
  ex('db_floor', 'Dumbbell floor press', 'db', 'hpush', 'chest triceps', 'delts', { q: 3.5 },
    'Lie on the floor. Lower until your upper arms touch down, pause, press.');
  ex('pushup', 'Push-up', '', 'hpush', 'chest', 'triceps delts abs', { q: 3, kind: 'bw', av: ['wrists'] },
    'Body straight from head to heels, chest to the floor. Hands on a chair makes it easier, feet up makes it harder.');
  ex('band_press', 'Banded chest press', 'band', 'hpush', 'chest', 'triceps delts', { q: 2.6 },
    'Band around your back or anchored behind you at chest height. Press forward.');
  ex('dip', 'Dips', 'dipbars', 'hpush', 'chest triceps', 'delts', { q: 3.7, d: 3, kind: 'bw', av: ['shoulders'] },
    'Lean slightly forward, lower until your elbows reach about 90 degrees, press up.');

  // --- incline push
  ex('inc_press_m', 'Machine incline press', 'incpress', 'ipush', 'chest delts', 'triceps', { q: 4.4 },
    'Handles level with your upper chest. Push up and forward, return to a stretch.');
  ex('inc_db', 'Incline dumbbell press', 'db+incb', 'ipush', 'chest delts', 'triceps', { q: 4.5 },
    'Bench at about 30 degrees. Lower beside your upper chest, press up.');
  ex('inc_bar', 'Incline barbell press', 'rack+incb', 'ipush', 'chest delts', 'triceps', { q: 4.1, d: 2, av: ['shoulders'] },
    'Bench at about 30 degrees. Lower the bar to your upper chest, press up.');
  ex('feet_pushup', 'Feet-raised push-up', 'chair|bench', 'ipush', 'chest delts', 'triceps abs', { q: 2.8, d: 2, kind: 'bw', av: ['wrists', 'shoulders'] },
    'Feet on a sturdy surface, body straight. Lower your chest to the floor and press.');
  ex('cable_low_fly', 'Low-to-high cable fly', 'cable', 'ipush', 'chest', 'delts', { q: 3.4 },
    'Pulleys at the bottom. Sweep your hands up and together in front of your face.');

  // --- chest fly
  ex('pec_deck', 'Pec deck fly', 'pecdeck', 'fly', 'chest', 'delts', { q: 4.2 },
    'Slight bend in your elbows. Bring the handles together, squeeze, open slowly to a stretch.');
  ex('cable_fly', 'Cable fly', 'cable', 'fly', 'chest', 'delts', { q: 4 },
    'One handle in each hand, pulleys at shoulder height. Step forward and hug the handles together.');
  ex('db_fly', 'Dumbbell fly', 'db+bench', 'fly', 'chest', 'delts', { q: 3.1, av: ['shoulders'] },
    'Light weights, soft elbows. Open wide until you feel a stretch, then hug them back up.');
  ex('band_fly', 'Banded fly', 'band', 'fly', 'chest', 'delts', { q: 2.3 },
    'Band anchored behind you at chest height. Arms nearly straight, bring your hands together.');

  // --- overhead push
  ex('shoulder_press', 'Machine shoulder press', 'shoulderpress', 'vpush', 'delts', 'triceps', { q: 4.5, av: ['shoulders'] },
    'Back on the pad. Press up until your arms are nearly straight, lower to ear height.');
  ex('db_press', 'Dumbbell shoulder press', 'db', 'vpush', 'delts', 'triceps', { q: 4.4, av: ['shoulders'] },
    'Sit or stand, weights at ear height. Press overhead, ribs down, lower slowly.');
  ex('ohp', 'Barbell overhead press', 'bar', 'vpush', 'delts', 'triceps abs', { q: 4.1, d: 2, av: ['shoulders', 'back'] },
    'Bar at your collarbones, glutes tight. Press straight up and move your head through at the top.');
  ex('kb_press', 'Kettlebell press', 'kb', 'vpush', 'delts', 'triceps', { q: 3.4, uni: 1, av: ['shoulders'] },
    'Bell rests on your forearm. Press overhead without leaning away.');
  ex('band_ohp', 'Banded shoulder press', 'band', 'vpush', 'delts', 'triceps', { q: 2.7, av: ['shoulders'] },
    'Stand on the band, hands at your shoulders. Press overhead.');
  ex('pike', 'Pike push-up', '', 'vpush', 'delts', 'triceps', { q: 2.5, d: 2, kind: 'bw', av: ['wrists', 'shoulders'] },
    'Hips high in an upside-down V. Lower the top of your head between your hands, press back up.');

  // --- vertical pull
  ex('pulldown', 'Lat pulldown', 'pulldown', 'vpull', 'lats', 'biceps upperback', { q: 4.8 },
    'Lean back slightly. Pull the bar to your upper chest by driving your elbows down, return to a full stretch.');
  ex('assist_pullup', 'Assisted pull-up', 'assist', 'vpull', 'lats', 'biceps upperback', { q: 4.3 },
    'Kneel on the pad. Pull your chest towards the handles, lower all the way. More weight on the stack means more help.');
  ex('pullup', 'Pull-up', 'pullbar', 'vpull', 'lats', 'biceps upperback', { q: 4.4, d: 3, kind: 'bw', reps: '4–10', av: ['shoulders'] },
    'Hands just wider than your shoulders. Pull until your chin clears the bar, lower to straight arms.');
  ex('chinup', 'Chin-up', 'pullbar', 'vpull', 'lats biceps', 'upperback', { q: 4.2, d: 2, kind: 'bw', reps: '4–10' },
    'Palms facing you, shoulder width. Pull until your chin clears the bar, lower all the way.');
  ex('neutral_pullup', 'Neutral-grip pull-up', 'pullbar', 'vpull', 'lats', 'biceps upperback forearms', { q: 4.15, d: 2, kind: 'bw', reps: '4–10' },
    'Needs a bar with handles that stick out. Palms face each other. Pull your elbows down in front of you until your chin passes your hands.');
  ex('band_pullup', 'Band-assisted pull-up', 'pullbar+band', 'vpull', 'lats', 'biceps upperback', { q: 4.1, kind: 'bw', reps: '5–10' },
    'Loop a band over the bar and put a foot or knee in it. Pull up, lower slowly. Use a thinner band as you improve.');
  ex('neg_pullup', 'Lowering-only pull-up', 'pullbar', 'vpull', 'lats', 'biceps upperback', { q: 3.5, kind: 'bw', reps: '3–6' },
    'Step or jump to the top position, then take five seconds to lower. This builds your first full pull-up.');
  ex('band_pulldown', 'Banded pulldown', 'band', 'vpull', 'lats', 'biceps', { q: 3 },
    'Band anchored high on a door or bar. Kneel and drive your elbows to your ribs.');
  ex('straight_pull', 'Straight-arm cable pulldown', 'cable', 'vpull', 'lats', 'triceps', { q: 3.6 },
    'Arms nearly straight. Sweep the bar from eye level to your thighs, feeling it beside your ribs.');

  // --- horizontal pull
  ex('low_row', 'Seated cable row', 'lowrow|cable', 'hpull', 'upperback lats', 'biceps rdelts', { q: 4.6 },
    'Sit tall. Pull the handle to your stomach, squeeze your shoulder blades, reach forward to a stretch.');
  ex('row_machine', 'Chest-supported row machine', 'rowm', 'hpull', 'upperback lats', 'biceps rdelts', { q: 4.7 },
    'Chest on the pad. Drive your elbows back, pause, let your shoulder blades spread as you return.');
  ex('tbar_row', 'T-bar row', 'tbar', 'hpull', 'upperback lats', 'biceps lowback', { q: 4.3, d: 2, av: ['back'] },
    'Hinge forward with a flat back. Pull the handle to your chest, lower to a stretch.');
  ex('bar_row', 'Barbell row', 'bar', 'hpull', 'upperback lats', 'biceps lowback rdelts', { q: 4.4, d: 2, av: ['back'] },
    'Hinge until your chest faces the floor. Pull the bar to your lower ribs, lower with control.');
  ex('db_row', 'One-arm dumbbell row', 'db+bench|db+chair', 'hpull', 'lats upperback', 'biceps rdelts', { q: 4.4, uni: 1 },
    'One hand and knee on the bench, back flat. Pull the weight to your hip.');
  ex('db_row2', 'Bent-over dumbbell row', 'db|kb', 'hpull', 'upperback lats', 'biceps rdelts lowback', { q: 3.9, av: ['back'] },
    'Hinge forward, back flat, one weight in each hand. Pull to your ribs, lower to a stretch.');
  ex('inv_row', 'Inverted row', 'rack|smith', 'hpull', 'upperback lats', 'biceps rdelts', { q: 3.4, kind: 'bw' },
    'Hang under a waist-high bar, body straight. Pull your chest to the bar. Lower bar is harder.');
  ex('trx_row', 'Suspension row', 'trx', 'hpull', 'upperback lats', 'biceps rdelts', { q: 3.6, kind: 'bw' },
    'Lean back holding the straps, body straight. Pull your chest to your hands. Walk your feet forward to make it harder.');
  ex('band_row', 'Banded row', 'band', 'hpull', 'upperback lats', 'biceps rdelts', { q: 3.1 },
    'Sit with the band around your feet, or anchor it at chest height. Pull to your ribs.');
  ex('prone_y', 'Face-down Y raise', '', 'hpull', 'upperback rdelts', 'lowback', { q: 1.7, kind: 'bw' },
    'Lie face down, arms overhead in a Y, thumbs up. Lift your arms and chest slightly and hold for two seconds.');

  // --- shoulders
  ex('db_lateral', 'Dumbbell lateral raise', 'db', 'sdelt', 'delts', 'upperback', { q: 4.1, av: ['shoulders'] },
    'Light weights. Raise your arms out to the sides to shoulder height, lower for two to three seconds.');
  ex('cable_lateral', 'Cable lateral raise', 'cable', 'sdelt', 'delts', '', { q: 4.3, uni: 1, av: ['shoulders'] },
    'Low pulley, cable crossing behind or in front of you. Raise one arm out to shoulder height.');
  ex('lat_raise_m', 'Machine lateral raise', 'latraise', 'sdelt', 'delts', '', { q: 4.3, av: ['shoulders'] },
    'Pads on your upper arms. Lift your elbows out to shoulder height, lower slowly.');
  ex('band_lateral', 'Banded lateral raise', 'band', 'sdelt', 'delts', '', { q: 2.8, av: ['shoulders'] },
    'Stand on the band. Raise your arms to the sides to shoulder height.');
  ex('rev_deck', 'Reverse pec deck', 'pecdeck', 'rdelt', 'rdelts upperback', '', { q: 4.3 },
    'Face the pad. Open your arms wide with soft elbows, squeeze, return slowly.');
  ex('face_pull', 'Cable face pull', 'cable', 'rdelt', 'rdelts upperback', 'biceps', { q: 4.1 },
    'Rope at head height. Pull towards your forehead with elbows high and hands apart.');
  ex('db_rear', 'Dumbbell rear delt raise', 'db', 'rdelt', 'rdelts upperback', '', { q: 3.6 },
    'Hinge forward. Raise light weights out to the sides, leading with your elbows.');
  ex('band_apart', 'Band pull-apart', 'band', 'rdelt', 'rdelts upperback', '', { q: 3.1 },
    'Arms straight ahead holding the band. Pull it apart until it touches your chest.');

  // --- biceps
  ex('db_curl', 'Dumbbell curl', 'db', 'biceps', 'biceps', 'forearms', { q: 4 },
    'Elbows by your sides. Curl up, squeeze, lower for two to three seconds.');
  ex('inc_curl', 'Incline dumbbell curl', 'db+incb', 'biceps', 'biceps', 'forearms', { q: 4.1 },
    'Lie back on the bench and let your arms hang. Curl without moving your elbows forward.');
  ex('bar_curl', 'Barbell curl', 'bar|ez', 'biceps', 'biceps', 'forearms', { q: 4.1, av: ['wrists'] },
    'Elbows by your sides, body still. Curl to your chest, lower slowly.');
  ex('cable_curl', 'Cable curl', 'cable', 'biceps', 'biceps', 'forearms', { q: 4 },
    'Low pulley with a bar or rope. Elbows pinned, curl up, lower all the way.');
  ex('curl_machine', 'Machine curl', 'curlm', 'biceps', 'biceps', 'forearms', { q: 4.2 },
    'Upper arms flat on the pad. Curl the handles up, lower until your arms are nearly straight.');
  ex('hammer', 'Hammer curl', 'db', 'biceps', 'biceps forearms', '', { q: 3.6 },
    'Palms face each other the whole time. Curl up, lower slowly.');
  ex('band_curl', 'Banded curl', 'band', 'biceps', 'biceps', 'forearms', { q: 2.9 },
    'Stand on the band, elbows by your sides. Curl up against the stretch.');
  ex('trx_curl', 'Suspension curl', 'trx', 'biceps', 'biceps', 'forearms', { q: 2.8, kind: 'bw' },
    'Lean back, palms up, elbows high. Curl your body towards the handles.');

  // --- triceps
  ex('oh_cable', 'Overhead cable extension', 'cable', 'triceps', 'triceps', '', { q: 4.6, av: ['shoulders'] },
    'Face away from the pulley, rope behind your head. Straighten your arms up and forward, lower to a deep stretch.');
  ex('pushdown', 'Cable pushdown', 'cable', 'triceps', 'triceps', '', { q: 4.1 },
    'Elbows pinned to your sides. Push down until your arms are straight, return to chest height.');
  ex('tricep_m', 'Triceps press machine', 'tricepm', 'triceps', 'triceps', 'chest delts', { q: 4 },
    'Back on the pad, handles by your sides. Push down until straight, rise slowly.');
  ex('db_oh_ext', 'Overhead dumbbell extension', 'db', 'triceps', 'triceps', '', { q: 4.2, av: ['shoulders'] },
    'Hold one weight behind your head, elbows pointing up. Straighten your arms, lower to a deep stretch.');
  ex('skull', 'Lying triceps extension', 'ez+bench|bar+bench', 'triceps', 'triceps', '', { q: 4, d: 2 },
    'Lie on the bench. Lower the bar past the top of your head by bending your elbows, then straighten.');
  ex('close_push', 'Close-hands push-up', '', 'triceps', 'triceps chest', 'delts abs', { q: 2.7, d: 2, kind: 'bw', av: ['wrists'] },
    'Hands under your chest, elbows brushing your ribs. From your knees is fine.');
  ex('chair_dip', 'Bench dip', 'chair|bench', 'triceps', 'triceps', 'chest delts', { q: 2.6, kind: 'bw', av: ['shoulders', 'wrists'] },
    'Hands on the edge behind you, hips close to it. Lower until your elbows reach about 90 degrees, press up.');
  ex('band_pushdown', 'Banded pushdown', 'band', 'triceps', 'triceps', '', { q: 3.1 },
    'Band anchored high. Elbows by your sides, push down until straight.');

  // --- core
  ex('cable_crunch', 'Kneeling cable crunch', 'cable', 'core', 'abs', 'obliques', { q: 4.2 },
    'Kneel below a high pulley, rope by your ears. Curl your ribs towards your hips, hips stay still.');
  ex('ab_machine', 'Ab crunch machine', 'abm', 'core', 'abs', 'obliques', { q: 4.3 },
    'Hold the handles by your head. Curl your ribs towards your hips, return slowly.');
  ex('captain_raise', 'Captain’s chair knee raise', 'captain', 'core', 'abs', 'obliques', { q: 4 },
    'Back against the pad, forearms down. Bring your knees up and curl your hips off the pad.');
  ex('hang_raise', 'Hanging knee raise', 'pullbar', 'core', 'abs', 'obliques forearms', { q: 3.9, d: 2, kind: 'bw' },
    'Hang from the bar. Bring your knees to your chest without swinging, lower slowly.');
  ex('wheel', 'Ab wheel rollout', 'wheel', 'core', 'abs', 'lats obliques', { q: 4, d: 2, kind: 'bw', av: ['back'] },
    'From your knees, glutes tight. Roll forward only as far as your back stays flat, pull back.');
  ex('pallof', 'Anti-twist press', 'cable|band', 'core', 'obliques abs', '', { q: 3.6, uni: 1 },
    'Stand side-on to the anchor, hands at your chest. Press straight out and do not let it turn you.');
  ex('twist_machine', 'Torso rotation machine', 'twistm', 'core', 'obliques', 'abs', { q: 3.3, uni: 1, av: ['back'] },
    'Light weight, slow turns. Twist from your ribs and stop before it feels forced.');
  ex('plank', 'Plank', '', 'core', 'abs', 'obliques glutes', { q: 2.9, kind: 'time' },
    'Elbows under shoulders, squeeze your glutes, body in one line. Stop when your hips sag.');
  ex('side_plank', 'Side plank', '', 'core', 'obliques', 'abs abductors', { q: 2.9, kind: 'time', uni: 1 },
    'Hand or elbow under your shoulder. Lift your hips so your body is one straight line. Hold.');
  ex('dead_bug', 'Dead bug', '', 'core', 'abs', 'obliques', { q: 2.8, kind: 'bw' },
    'Lower back pressed into the floor. Slowly reach one arm and the opposite leg out, return, switch sides.');
  ex('bicycle', 'Bicycle crunch', '', 'core', 'abs obliques', '', { q: 2.7, kind: 'bw', av: ['back'] },
    'Bring opposite elbow and knee together while the other leg reaches out. Slow beats fast.');
  ex('ball_crunch', 'Stability ball crunch', 'ball', 'core', 'abs', 'obliques', { q: 3.4, kind: 'bw' },
    'Lower back on the ball, feet flat. Let your ribs open over the ball, then curl up.');

  // --- cardio
  const c = { kind: 'cardio', q: 3.5 };
  ex('treadmill_c', 'Treadmill, uphill walk or run', 'treadmill', 'cardio', 'cardio', 'calves quads glutes', { ...c, q: 3.8, av: ['knees'] },
    'Walking at a steep incline is as good as running and kinder to your knees.');
  ex('elliptical_c', 'Elliptical', 'elliptical', 'cardio', 'cardio', 'quads glutes', c,
    'Push and pull the handles, keep a steady rhythm.');
  ex('bike_c', 'Exercise bike', 'bike', 'cardio', 'cardio', 'quads', { ...c, q: 3.9 },
    'Seat height so your knee stays slightly bent at the bottom. Easy on the joints.');
  ex('rower_c', 'Rowing machine', 'rower', 'cardio', 'cardio', 'upperback quads hams', { ...c, q: 3.8, av: ['back'] },
    'Push with your legs first, then lean back, then pull. Reverse the order on the way in.');
  ex('stairs_c', 'Stair climber', 'stairs', 'cardio', 'cardio', 'glutes quads calves', { ...c, q: 3.6, av: ['knees'] },
    'Stand tall and touch the rails lightly. Leaning on them makes it easier than it should be.');
  ex('rope_c', 'Jump rope', 'rope', 'cardio', 'cardio', 'calves', { ...c, q: 3.4, d: 2, av: ['knees'] },
    'Small jumps, turn the rope from your wrists. Rest whenever you trip.');
  ex('walk_c', 'Brisk walk or jog outside', '', 'cardio', 'cardio', 'calves quads', { ...c, q: 2.6 },
    'Fast enough that you can talk but not sing.');
  ex('jacks_c', 'Jumping jacks and high knees', '', 'cardio', 'cardio', 'calves delts', { ...c, q: 1.9, av: ['knees'] },
    'Alternate 40 seconds of work with 20 seconds of rest.');

  const MUSCLES = {
    chest: 'Chest', delts: 'Shoulders', rdelts: 'Rear shoulders', upperback: 'Upper back', lats: 'Lats', lowback: 'Lower back',
    biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', abs: 'Abs', obliques: 'Sides', glutes: 'Glutes',
    quads: 'Quads', hams: 'Hamstrings', calves: 'Calves', adductors: 'Inner thigh', abductors: 'Outer hip', cardio: 'Heart and lungs',
  };

  /* What the planner does, and why. `note` is shown when the source needs a caveat. */
  const EVIDENCE = [
    { id: 'freq', rule: 'Aim to train every major muscle at least twice a week.', src: 'ACSM position stand, 2026 (137 systematic reviews)', url: 'https://doi.org/10.1249/MSS.0000000000003897', note: 'Twice a week helped strength. For size, total weekly sets mattered more than how they were spread.' },
    { id: 'effort', rule: 'Work hard, but stop 2 to 3 reps short of failing. Going all the way to failure did not add strength or size.', src: 'ACSM position stand, 2026 (137 systematic reviews)', url: 'https://doi.org/10.1249/MSS.0000000000003897', note: 'The exact number of reps to leave is not settled.' },
    { id: 'volume', rule: 'At least 4 hard sets per muscle per week is worthwhile. Around 10 or more is better for size.', src: 'Iversen et al., Sports Medicine, 2021', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8449772/' },
    { id: 'compound', rule: 'Big two-limb, multi-joint lifts first: a leg press or squat, a pull and a push.', src: 'Iversen et al., 2021', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8449772/' },
    { id: 'order', rule: 'Your priority muscles come first in the session, because strength improves most in whatever you do first.', src: 'Nunes et al., 2021', url: 'https://pubmed.ncbi.nlm.nih.gov/32077380/', note: 'Muscle growth was similar in either order.' },
    { id: 'maintain', rule: 'Muscles set to maintain get about 4 sets a week. You can hold on to size with far less work than it took to build, if the weight stays heavy.', src: 'Spiering et al., 2021', url: 'https://pubmed.ncbi.nlm.nih.gov/33629972/', note: 'Shown mainly in younger adults. Older adults need more.' },
    { id: 'split', rule: 'Full-body and split routines work equally well for the same weekly sets, so pick the one you like.', src: 'Ramos-Campo et al., 2024', url: 'https://pubmed.ncbi.nlm.nih.gov/38595233/' },
    { id: 'machine', rule: 'Machines and free weights build similar strength and size, so new lifters start on machines.', src: 'Haugen et al., 2023', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10426227/' },
    { id: 'rest', rule: 'Rest over a minute between sets. Beyond 90 seconds adds little for size.', src: 'Singer et al., 2024', url: 'https://www.frontiersin.org/articles/10.3389/fspor.2024.1429789/full', note: 'The ACSM review found no clear difference between short and long rests for strength.' },
    { id: 'superset', rule: 'Pairing exercises can roughly halve lifting time, so short sessions use pairs.', src: 'Iversen et al., 2021', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8449772/' },
    { id: 'curl', rule: 'Seated leg curls are picked over lying ones, and overhead triceps work over pushdowns.', src: 'Maeo et al., 2021 and 2023, cited in this review', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11906226/', note: 'Small studies. The other version still works.' },
    { id: 'calf', rule: 'Standing calf raises are picked over seated ones.', src: 'Kinoshita et al., 2023', url: 'https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2023.1272106/full' },
    { id: 'glute', rule: 'Squats and hip thrusts grow glutes about equally, and squats add more thigh.', src: 'Plotkin et al., 2023', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10593473/' },
    { id: 'cardio', rule: 'Aim for 150 minutes of moderate cardio a week, counting activity outside this plan.', src: 'World Health Organization, 2020', url: 'https://bjsm.bmj.com/content/54/24/1451' },
    { id: 'concurrent', rule: 'Cardio does not cancel out your gains in size or strength.', src: 'Schumann et al., 2022', url: 'https://link.springer.com/article/10.1007/s40279-021-01587-7' },
  ];

  root.Data = { EQUIPMENT: E, GROUPS, EXERCISES: X, byId: Object.fromEntries(X.map((x) => [x.id, x])), MUSCLES, EVIDENCE };
})(typeof window !== 'undefined' ? window : globalThis);
