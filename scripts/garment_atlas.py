"""Transfer original material colors onto UV charts before shipping the reduced mesh."""
import numpy as np
import xatlas
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scipy.spatial import cKDTree

def ray_color(points, faces, colors, origins, directions, limit, fallback):
    """Sample the first source triangle, including small seams over broad panels."""
    from embreex.mesh_construction import TriangleMesh
    from embreex.rtcore_scene import EmbreeScene
    scene = EmbreeScene()
    _mesh = TriangleMesh(scene, points.astype('f'), faces.astype('i'))
    hit = scene.run(np.ascontiguousarray(origins, 'f'), np.ascontiguousarray(directions, 'f'), output=1)
    valid = (hit['primID'] >= 0) & (hit['tfar'] < limit)
    tri = faces[hit['primID'][valid]]
    u, v = hit['u'][valid], hit['v'][valid]
    weights = np.column_stack([1-u-v, u, v])
    out = fallback.copy()
    out[valid] = np.einsum('ij,ijk->ik', weights, colors[tri])
    return out


def unwrap(vertices, faces, source, colors, source_faces, ray_bake):
    atlas = xatlas.Atlas()
    atlas.add_mesh(vertices.astype('f'), faces.astype('uint32'))
    options = xatlas.PackOptions()
    options.resolution = 512
    options.padding = 3
    atlas.generate(pack_options=options)
    mapping, triangles, uv = atlas[0]
    assert np.array_equal(mapping[triangles], faces)
    # Match the renderer's 0.8% inset and texel centers.
    pixels = (uv*.984+.008)*512-.5
    surface = np.full((512, 512, 3), np.nan)
    facing = np.zeros_like(surface)
    for tri in triangles:
        a, b, c = pixels[tri]
        lo = np.floor(pixels[tri].min(0)).astype(int)
        hi = np.ceil(pixels[tri].max(0)).astype(int)
        y, x = np.mgrid[lo[1]:hi[1]+1, lo[0]:hi[0]+1]
        d, e = b-a, c-a
        det = d[0]*e[1]-d[1]*e[0]
        if abs(det) < 1e-6:
            continue
        u = ((x-a[0])*e[1]-(y-a[1])*e[0])/det
        v = ((y-a[1])*d[0]-(x-a[0])*d[1])/det
        inside = (u>=0) & (v>=0) & (u+v<=1)
        p, q, r = vertices[mapping[tri]]
        normal = np.cross(q-p, r-p)
        facing[y[inside], x[inside]] = normal/max(np.linalg.norm(normal), 1e-10)
        surface[y[inside], x[inside]] = p + u[inside,None]*(q-p) + v[inside,None]*(r-p)
    valid = np.isfinite(surface[:,:,0])
    image = np.zeros_like(surface, dtype='uint8')
    # Cloth lining sits millimetres behind the outer shell. Match facing as
    # well as distance so the two materials do not alternate across a panel.
    a, b, c = source[source_faces].transpose(1, 0, 2)
    normals = np.cross(b-a, c-a)
    summed = np.zeros_like(source)
    for column in source_faces.T:
        np.add.at(summed, column, normals)
    summed /= np.maximum(np.linalg.norm(summed, axis=1, keepdims=True), 1e-12)
    tree = cKDTree(source)
    dist, ids = tree.query(surface[valid], k=18, workers=3)
    alignment = np.einsum('ijk,ik->ij', summed[ids], facing[valid])
    weights = np.exp(-dist/.005 + 4*alignment)
    image[valid] = np.einsum('ij,ijk->ik', weights, colors[ids])/weights.sum(1)[:,None]
    # Cast from just above the panel to pick up raised seams and small prints.
    if ray_bake:
        direction = facing[valid]
        image[valid] = ray_color(source, source_faces, colors, surface[valid]+.022*direction,
                                 -direction, .045, image[valid])
    # Dilate into chart padding to avoid seams in mipmaps.
    image = image[tuple(distance_transform_edt(~valid, return_indices=True, return_distances=False))]
    u, v = np.rint(uv*4095).astype('uint32').T
    packed = u | (v << 12) | 0xff000000
    sigma = .41 if ray_bake else .75
    return mapping, triangles, packed, Image.fromarray(gaussian_filter(image, (sigma,sigma,0)))


def plush_shell(name, points, faces, colors, profile):
    """Resample the imported torso on closed rings sized to the plush rig."""
    length = {'counterlight':.53, 'thermocline':.62, 'faceoff':.8,
              'cold_front':.51, 'swerve':.46, 'tall_story':.69,
              'apiary':.83, 'sunbreak':.68, 'fairlead':.66,
              'hydrofoil':.54, 'lapwing':.55, 'thermals_vest':.85,
              'chicane_jacket':.79, 'mainspring':.66, 'gondola':.68,
              'dovetail':.58, 'canele':.55, 'gouache':.70, 'amaro':.62}[name]
    # Unroll the source from the spine. Exclude outstretched human arms.
    x, depth, height = points.T
    radius = np.hypot(x, depth)
    keep = (height<.025) & (height>-length-.04) & (abs(x)<.24) & (radius>.07)
    u = .5 + np.arctan2(x[keep], -depth[keep])/(2*np.pi)
    v = -height[keep]/length
    samples = np.column_stack([u, v])
    grid = np.indices((512,512))[::-1].transpose(1,2,0)/511
    dist, ids = cKDTree(samples).query(grid, k=8, workers=3)
    # Prefer the outer cloth over the lining at the same angle and height.
    score = -dist*180 + np.minimum(radius[keep][ids],.25)*55
    weights = np.exp(score-score.max(2,keepdims=True))
    weights /= weights.sum(2,keepdims=True)
    pixels = np.einsum('ijk,ijkl->ijl',weights,colors[keep][ids])
    theta = (grid[:,:,0].ravel()-.5)*2*np.pi
    radial = np.column_stack([np.sin(theta), -np.cos(theta), np.zeros_like(theta)])
    origins = radial*.32
    origins[:,2] = -grid[:,:,1].ravel()*length
    torso = faces[np.abs(points[faces,0]).mean(1)<.238]
    cloth = ray_color(points, torso, colors, origins, -radial, .25, pixels.reshape(-1,3))
    tile = Image.fromarray(gaussian_filter(cloth.reshape(pixels.shape),(.65,.65,0)).astype('uint8'))
    relief = gaussian_filter((weights*radius[keep][ids]).sum(2),8)
    # Shoulder, belly and hem sizes are in millimetres. Retain source folds
    # within the clearance between the arm pivots and the soft body.
    j,i = np.mgrid[0:21,0:49]
    angle = (i/48-.5)*2*np.pi
    y = profile[-1,0] + j/20*(profile[0,0]-profile[-1,0])
    center,w,d = [np.interp(y, profile[:,0], col) for col in profile.T[1:]]
    folds = relief[np.rint(j*511/20).astype(int),np.rint(i*511/48).astype(int)]
    delta = np.clip(70*(folds-folds.mean(1,keepdims=True)), -3, 3)
    delta[:,-1] = delta[:,0]
    xyz = np.stack([(w+delta)*np.sin(angle),y,center+(d+delta)*np.cos(angle)],2).reshape(-1,3)
    a = (j[:-1,:-1]*49+i[:-1,:-1]).ravel()
    faces = np.vstack([np.column_stack([a,a+49,a+1]),np.column_stack([a+1,a+49,a+50])])
    uv = np.column_stack([i.ravel()/48,j.ravel()/20])
    return np.rint(xyz), faces, uv, tile
