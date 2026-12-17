import {STUDIO_VIDEO,studioCoverGeometry,studioIntroAmount,studioGrainAmount,studioAppearance,studioIntroHas} from './studio-video-model.js';
const surface=(width,height)=>{const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;return canvas;};

// Same compositor for the preview and the MP4; all timings use the video timeline.
export function createStudioFrameRenderer(canvas,image,options={}) {
  const {intro}=studioAppearance(options);
  canvas.width=STUDIO_VIDEO.width;canvas.height=STUDIO_VIDEO.height;
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw Error('Impossible de préparer l’image.');
  const g=studioCoverGeometry(image.width||image.naturalWidth,image.height||image.naturalHeight);
  const art=surface(1080,1080),artCtx=art.getContext('2d');
  artCtx.drawImage(image,g.sx,g.sy,g.sw,g.sh,0,0,1080,1080);
  const blurred=[],grain=[];
  if(studioIntroHas(intro,'blur')) {
    const padded=surface(1280,1280),pad=padded.getContext('2d');
    // Extend the edge pixels so blurring neither zooms the artwork nor darkens its edges.
    for(const [sx,sw,dx,dw] of [[0,1,0,100],[0,1080,100,1080],[1079,1,1180,100]])
      for(const [sy,sh,dy,dh] of [[0,1,0,100],[0,1080,100,1080],[1079,1,1180,100]])
        pad.drawImage(art,sx,sy,sw,sh,dx,dy,dw,dh);
    // Cache blur levels, blending adjacent levels for a smooth, inexpensive fade.
    for(let level=0;level<=8;level++) {
      if(!level){blurred.push(art);continue;}
      const layer=surface(1080,1080),c=layer.getContext('2d');
      if('filter' in c){c.filter=`blur(${level*4}px)`;c.drawImage(padded,-100,-100);}
      else {
        // WebKit versions without Canvas.filter: separable box blur, identical geometry.
        c.drawImage(art,0,0);const pixels=c.getImageData(0,0,1080,1080);
        boxBlur(pixels.data,1080,1080,level*3);c.putImageData(pixels,0,0);
      }
      blurred.push(layer);
    }
  }
  {
    let seed=417;
    for(let frame=0;frame<6;frame++) {
      const layer=surface(512,512),c=layer.getContext('2d'),pixels=c.createImageData(512,512);
      for(let i=0;i<pixels.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed>>>24;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=n;pixels.data[i+3]=255;}
      c.putImageData(pixels,0,0);grain.push(layer);
    }
  }
  let sharpRadius=-1;
  return seconds=>{
    const amount=studioIntroAmount(seconds,options),grainAmount=studioGrainAmount(seconds,options),radius=studioAppearance(options).corners*5.4;
    if(!amount&&!grainAmount&&sharpRadius===radius)return;
    sharpRadius=amount||grainAmount?-1:radius;
    ctx.fillStyle='#000';ctx.fillRect(0,0,1920,1080);
    ctx.save();ctx.beginPath();ctx.roundRect(420,0,1080,1080,radius);ctx.clip();
    if(studioIntroHas(intro,'blur')&&amount>0){
      const position=amount*8,lo=Math.floor(position),hi=Math.min(8,lo+1);
      ctx.drawImage(blurred[lo],420,0);ctx.globalAlpha=position-lo;ctx.drawImage(blurred[hi],420,0);ctx.globalAlpha=1;
    }else ctx.drawImage(art,420,0);
    if(grainAmount>0){ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=grainAmount*.95;ctx.drawImage(grain[Math.floor(Math.max(0,seconds)*24)%grain.length],420,0,1080,1080);}
    ctx.restore();
  };
}

// Three fast, edge-clamped box passes approximate a Gaussian blur without CSS filters.
function boxBlur(data,width,height,radius) {
  const scratch=new Uint8ClampedArray(data.length),window=radius*2+1;
  for(let pass=0;pass<3;pass++) {
    for(let y=0;y<height;y++)for(let channel=0;channel<3;channel++) {
      let sum=0;const row=y*width*4;
      for(let n=-radius;n<=radius;n++)sum+=data[row+Math.max(0,Math.min(width-1,n))*4+channel];
      for(let x=0;x<width;x++){scratch[row+x*4+channel]=sum/window;sum+=data[row+Math.min(width-1,x+radius+1)*4+channel]-data[row+Math.max(0,x-radius)*4+channel];}
    }
    for(let x=0;x<width;x++)for(let channel=0;channel<3;channel++) {
      let sum=0;for(let n=-radius;n<=radius;n++)sum+=scratch[(Math.max(0,Math.min(height-1,n))*width+x)*4+channel];
      for(let y=0;y<height;y++){data[(y*width+x)*4+channel]=sum/window;sum+=scratch[(Math.min(height-1,y+radius+1)*width+x)*4+channel]-scratch[(Math.max(0,y-radius)*width+x)*4+channel];}
    }
  }
}
