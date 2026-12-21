use std::env;

fn main() {
    let mut fps = 30u32;
    let mut duration = 3u32;
    let mut name = String::from("animation");

    let mut args = env::args().skip(1);
    while let Some(arg) = args.next() {
        match arg.as_str() {
            "--fps" => fps = args.next().unwrap_or_else(|| "30".into()).parse().unwrap_or(30),
            "--duration" => duration = args.next().unwrap_or_else(|| "3".into()).parse().unwrap_or(3),
            "--name" => name = args.next().unwrap_or_else(|| "animation".into()),
            _ => {}
        }
    }

    let frames = fps * duration;
    println!("name={}", name);
    println!("fps={}", fps);
    println!("duration_seconds={}", duration);
    println!("total_frames={}", frames);
    println!("suggested_output=out/{}.mp4", name);
}
