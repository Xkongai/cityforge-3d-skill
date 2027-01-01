"""Optional GLB round trip. Run only in a separate Blender background session."""
import math
import tempfile
from pathlib import Path


def verify():
    import bpy
    if not bpy.app.background or bpy.data.filepath:
        raise SystemExit("Use --background --factory-startup without opening a project")
    scene = bpy.data.scenes.new("CityForge test")
    bpy.context.window.scene = scene
    with tempfile.TemporaryDirectory() as temp:
        model = str(Path(temp) / "sample.glb")
        bpy.ops.mesh.primitive_cube_add(size=2)
        bpy.context.object.scale = (3, 4, 6)
        bpy.ops.export_scene.gltf(filepath=model, export_format="GLB", use_selection=True)
        bpy.ops.object.select_all(action="DESELECT")
        bpy.ops.import_scene.gltf(filepath=model)
        mesh, = [obj for obj in bpy.context.selected_objects if obj.type=="MESH"]
        bpy.context.view_layer.update()
        if not all(math.isclose(v,w,abs_tol=.001) for v,w in zip(mesh.dimensions,(6,8,12))):
            raise RuntimeError("GLB scale mismatch")
        print("CityForge GLB OK", bpy.app.version_string, list(mesh.dimensions))


if __name__ == "__main__":
    verify()
